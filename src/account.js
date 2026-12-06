import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const accountPanel = document.querySelector("#account-panel");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const loginTab = document.querySelector("#show-login");
const registerTab = document.querySelector("#show-register");
const accountMessage = document.querySelector("#account-message");
const dashboardMessage = document.querySelector("#dashboard-message");
const titleContent = document.querySelector(".title-content");
const signoutButton = document.querySelector("#signout-button");
const playerName = document.querySelector("#player-name");
const playerEmail = document.querySelector("#player-email");
const bestScore = document.querySelector("#best-score");
const totalCoins = document.querySelector("#total-coins");
const runsPlayed = document.querySelector("#runs-played");
const highScoreList = document.querySelector("#high-score-list");
const configurationMessage = "Add your Supabase project URL and anon key in src/supabase-config.js to enable accounts.";

function requireElement(element, name) {
  if (!(element instanceof HTMLElement)) {
    throw new Error(`The ${name} could not be found.`);
  }
  return element;
}

requireElement(accountPanel, "account panel");
requireElement(loginForm, "login form");
requireElement(registerForm, "registration form");
requireElement(loginTab, "login tab");
requireElement(registerTab, "registration tab");
requireElement(accountMessage, "account message");
requireElement(dashboardMessage, "dashboard message");
requireElement(titleContent, "player dashboard");
requireElement(signoutButton, "sign-out button");
requireElement(playerName, "player name");
requireElement(playerEmail, "player email");
requireElement(bestScore, "best score");
requireElement(totalCoins, "total coins");
requireElement(runsPlayed, "run count");
requireElement(highScoreList, "high-score list");

function createAccountController({ onSettingsLoaded }) {
  let supabase = null;
  let currentUser = null;
  let loadingUserId = null;
  let loadedUserId = null;
  let settingsSaveQueue = Promise.resolve();
  let accountSetupMessage = "";
  let accountSetupIsError = false;
  const fields = {
    loginEmail: loginForm.elements.namedItem("email"),
    loginPassword: loginForm.elements.namedItem("password"),
    registerName: registerForm.elements.namedItem("name"),
    registerEmail: registerForm.elements.namedItem("email"),
    registerPassword: registerForm.elements.namedItem("password"),
  };

  for (const [name, field] of Object.entries(fields)) {
    if (!(field instanceof HTMLInputElement)) {
      throw new Error(`The ${name} field could not be found.`);
    }
  }

  function showMessage(element, message, isError = false) {
    element.textContent = message;
    element.dataset.state = isError ? "error" : "info";
  }

  function showLogin() {
    currentUser = null;
    loadingUserId = null;
    loadedUserId = null;
    accountPanel.hidden = false;
    titleContent.hidden = true;
    setAuthMode("login");
  }

  function setAuthMode(mode) {
    const isLogin = mode === "login";
    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    loginTab.setAttribute("aria-pressed", String(isLogin));
    registerTab.setAttribute("aria-pressed", String(!isLogin));
    showMessage(accountMessage, supabase ? "" : accountSetupMessage, accountSetupIsError);
  }

  function setBusy(form, busy) {
    const submit = form.querySelector('button[type="submit"]');
    if (!(submit instanceof HTMLButtonElement)) {
      throw new Error("An account form submit button could not be found.");
    }
    submit.disabled = busy;
  }

  async function loadDashboard(user, force = false) {
    if (!supabase || (!force && (loadedUserId === user.id || loadingUserId === user.id))) {
      return;
    }

    currentUser = user;
    loadingUserId = user.id;
    const [profileResult, settingsResult, progressResult, scoresResult] = await Promise.all([
      supabase.from("profiles").select("username").eq("id", user.id).maybeSingle(),
      supabase.from("player_settings").select("character, costume").eq("user_id", user.id).maybeSingle(),
      supabase.from("game_progress").select("best_score, total_coins, runs_played").eq("user_id", user.id).maybeSingle(),
      supabase.from("high_scores").select("score, coins, created_at").eq("user_id", user.id)
        .order("score", { ascending: false }).limit(5),
    ]);

    const failedResult = [profileResult, settingsResult, progressResult, scoresResult]
      .find((result) => result.error);
    if (failedResult) {
      loadingUserId = null;
      accountPanel.hidden = true;
      titleContent.hidden = false;
      showMessage(dashboardMessage, `Could not load player data: ${failedResult.error.message}`, true);
      return;
    }

    const profile = profileResult.data;
    const settings = settingsResult.data;
    const progress = progressResult.data;
    playerName.textContent = profile?.username || user.user_metadata?.username || "Player";
    playerEmail.textContent = user.email || "";
    bestScore.textContent = String(progress?.best_score ?? 0);
    totalCoins.textContent = String(progress?.total_coins ?? 0);
    runsPlayed.textContent = String(progress?.runs_played ?? 0);
    highScoreList.replaceChildren();

    if (scoresResult.data.length === 0) {
      const emptyScore = document.createElement("li");
      emptyScore.textContent = "No runs saved yet.";
      highScoreList.append(emptyScore);
    } else {
      for (const score of scoresResult.data) {
        const scoreItem = document.createElement("li");
        scoreItem.textContent = `Score ${score.score} · ${score.coins} coins`;
        highScoreList.append(scoreItem);
      }
    }

    accountPanel.hidden = true;
    titleContent.hidden = false;
    loadingUserId = null;
    loadedUserId = user.id;
    showMessage(dashboardMessage, "");
    onSettingsLoaded({
      character: settings?.character,
      costume: settings?.costume,
    });
  }

  async function handleAuthState(session) {
    if (session?.user) {
      try {
        await loadDashboard(session.user);
      } catch (error) {
        loadingUserId = null;
        loadedUserId = null;
        accountPanel.hidden = true;
        titleContent.hidden = false;
        showMessage(dashboardMessage, `Could not load player data: ${error.message}`, true);
      }
    } else {
      showLogin();
    }
  }

  async function initialize() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      for (const form of [loginForm, registerForm]) {
        setBusy(form, true);
      }
      accountSetupMessage = configurationMessage;
      accountSetupIsError = true;
      showMessage(accountMessage, configurationMessage, true);
      return;
    }

    try {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.49.1");
      supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      supabase.auth.onAuthStateChange((_event, session) => {
        window.setTimeout(() => {
          void handleAuthState(session);
        }, 0);
      });

      const { data, error } = await supabase.auth.getSession();
      if (error) {
        throw error;
      }
      if (data.session?.user) {
        await loadDashboard(data.session.user);
      }
    } catch (error) {
      accountSetupMessage = `Could not connect to Supabase: ${error.message}`;
      accountSetupIsError = true;
      showMessage(accountMessage, `Could not connect to Supabase: ${error.message}`, true);
    }
  }

  loginTab.addEventListener("click", () => setAuthMode("login"));
  registerTab.addEventListener("click", () => setAuthMode("register"));

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) {
      showMessage(accountMessage, "Supabase is not configured.", true);
      return;
    }
    setBusy(loginForm, true);
    showMessage(accountMessage, "");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: fields.loginEmail.value.trim(),
        password: fields.loginPassword.value,
      });
      if (error) {
        throw error;
      }
    } catch (error) {
      showMessage(accountMessage, error.message, true);
    } finally {
      setBusy(loginForm, false);
    }
  });

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) {
      showMessage(accountMessage, "Supabase is not configured.", true);
      return;
    }
    setBusy(registerForm, true);
    showMessage(accountMessage, "");
    try {
      const { data, error } = await supabase.auth.signUp({
        email: fields.registerEmail.value.trim(),
        password: fields.registerPassword.value,
        options: {
          data: { username: fields.registerName.value.trim() },
        },
      });
      if (error) {
        throw error;
      }
      if (!data.session) {
        showMessage(accountMessage, "Account created. Check your email to confirm it before logging in.");
      }
    } catch (error) {
      showMessage(accountMessage, error.message, true);
    } finally {
      setBusy(registerForm, false);
    }
  });

  signoutButton.addEventListener("click", async () => {
    if (!supabase) {
      showMessage(dashboardMessage, "Supabase is not configured.", true);
      return;
    }
    signoutButton.disabled = true;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
    } catch (error) {
      showMessage(dashboardMessage, `Could not log out: ${error.message}`, true);
    } finally {
      signoutButton.disabled = false;
    }
  });

  void initialize();

  return {
    savePlayerSettings({ character, costume }) {
      if (!supabase || !currentUser) {
        return Promise.resolve();
      }
      const userId = currentUser.id;
      settingsSaveQueue = settingsSaveQueue.then(async () => {
        if (!supabase || currentUser?.id !== userId) {
          return;
        }
        try {
          const { error } = await supabase.from("player_settings").upsert({
            user_id: userId,
            character,
            costume,
            updated_at: new Date().toISOString(),
          });
          if (error) {
            showMessage(dashboardMessage, `Could not save player settings: ${error.message}`, true);
          }
        } catch (error) {
          showMessage(dashboardMessage, `Could not save player settings: ${error.message}`, true);
        }
      });
      return settingsSaveQueue;
    },
    async saveGameRun({ score, coins, character, costume }) {
      if (!supabase || !currentUser) {
        return;
      }
      let saveError;
      try {
        const { error } = await supabase.rpc("save_game_run", {
          p_score: score,
          p_coins: coins,
          p_character: character,
          p_costume: costume,
        });
        if (error) {
          saveError = error;
        }
      } catch (error) {
        saveError = error;
      }
      if (saveError) {
        showMessage(dashboardMessage, `Could not save game progress: ${saveError.message}`, true);
        return;
      }
      try {
        await loadDashboard(currentUser, true);
      } catch (error) {
        showMessage(dashboardMessage, `Could not refresh player data: ${error.message}`, true);
      }
    },
  };
}

export { createAccountController };
