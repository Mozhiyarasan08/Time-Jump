import { soundEffects } from "../sounds/effects.js";

const muteButton = document.querySelector("#audio-mute");
const testSoundButton = document.querySelector("#audio-test");
const volumeSlider = document.querySelector("#audio-volume");
const volumeDownButton = document.querySelector("#audio-volume-down");
const volumeUpButton = document.querySelector("#audio-volume-up");
const audioStatus = document.querySelector("#audio-status");
const settingsKey = "time-jump-audio-settings";

for (const [name, element] of Object.entries({
  muteButton,
  testSoundButton,
  volumeSlider,
  volumeDownButton,
  volumeUpButton,
  audioStatus,
})) {
  const expectedType = name === "volumeSlider"
    ? HTMLInputElement
    : name === "volumeDownButton" || name === "volumeUpButton" ||
        name === "muteButton" || name === "testSoundButton"
      ? HTMLButtonElement
      : HTMLElement;
  if (!(element instanceof expectedType)) {
    throw new Error(`The ${name} audio control could not be found.`);
  }
}

let volume = 1;
let isMuted = false;
let audioContext = null;
let masterGain = null;
let effectsGain = null;
let musicGain = null;
let musicTimer = null;
let musicStep = 0;

function showAudioStatus(message, isError = false) {
  audioStatus.textContent = message;
  audioStatus.dataset.state = isError ? "error" : "info";
}

function loadSettings() {
  try {
    const savedSettings = window.localStorage.getItem(settingsKey);
    if (!savedSettings) {
      return;
    }

    const parsedSettings = JSON.parse(savedSettings);
    if (typeof parsedSettings.volume === "number" &&
      Number.isFinite(parsedSettings.volume) &&
      parsedSettings.volume >= 0 &&
      parsedSettings.volume <= 1) {
      volume = parsedSettings.volume;
    }
    if (typeof parsedSettings.isMuted === "boolean") {
      isMuted = parsedSettings.isMuted;
    }
  } catch (error) {
    showAudioStatus(`Could not load saved audio settings: ${error.message}`, true);
  }
}

function saveSettings() {
  try {
    window.localStorage.setItem(settingsKey, JSON.stringify({ volume, isMuted }));
    showAudioStatus("");
  } catch (error) {
    showAudioStatus(`Could not save audio settings: ${error.message}`, true);
  }
}

function isAudioMuted() {
  return isMuted || volume === 0;
}

function updateControls() {
  volumeSlider.value = String(Math.round(volume * 100));
  volumeSlider.setAttribute("aria-valuetext", `${Math.round(volume * 100)} percent`);
  muteButton.textContent = isAudioMuted() ? "Unmute" : "Mute";
  muteButton.setAttribute("aria-label", isAudioMuted() ? "Unmute sound" : "Mute sound");
  muteButton.setAttribute("aria-pressed", String(isAudioMuted()));
  volumeDownButton.disabled = volume === 0;
  volumeUpButton.disabled = volume === 1;
}

function applyVolume() {
  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(
      isAudioMuted() ? 0 : volume,
      audioContext.currentTime,
      0.025,
    );
  }
  updateControls();
  saveSettings();
}

function getAudioContext() {
  if (audioContext) {
    return audioContext;
  }

  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    showAudioStatus("This browser does not support game audio.", true);
    return null;
  }

  try {
    audioContext = new AudioContextConstructor();
    masterGain = audioContext.createGain();
    effectsGain = audioContext.createGain();
    musicGain = audioContext.createGain();
    effectsGain.connect(masterGain);
    musicGain.connect(masterGain);
    masterGain.connect(audioContext.destination);
    masterGain.gain.value = isAudioMuted() ? 0 : volume;
    musicGain.gain.value = 0.85;
    return audioContext;
  } catch (error) {
    showAudioStatus(`Could not start game audio: ${error.message}`, true);
    return null;
  }
}

function resumeAudio() {
  const context = getAudioContext();
  if (!context) {
    return null;
  }

  if (context.state === "suspended") {
    context.resume().catch((error) => {
      showAudioStatus(`Could not resume game audio: ${error.message}`, true);
    });
  }
  return context;
}

function playTone(channel, frequency, endFrequency, duration, type, peak) {
  const context = resumeAudio();
  if (!context || !channel || isAudioMuted()) {
    return;
  }

  const startTime = context.currentTime;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(peak, startTime + 0.02);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(channel);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playMusicStep() {
  const melody = [261.63, 392, 329.63, 523.25, 440, 349.23, 293.66, 392];
  const bass = [130.81, 0, 196, 0, 164.81, 0, 146.83, 0];
  const step = musicStep % melody.length;
  playTone(musicGain, melody[step], melody[step] * 1.005, 0.28, "sine", 0.12);
  if (bass[step] > 0) {
    playTone(musicGain, bass[step], bass[step] * 0.99, 0.42, "triangle", 0.07);
  }
  musicStep += 1;
}

function startMusic() {
  if (musicTimer !== null) {
    return;
  }
  if (!resumeAudio()) {
    return;
  }

  musicStep = 0;
  playMusicStep();
  musicTimer = window.setInterval(playMusicStep, 320);
}

function stopMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

function playTestSound() {
  if (isAudioMuted()) {
    showAudioStatus("Unmute audio to hear the test sound.");
    return;
  }

  playEffect("test");
  showAudioStatus("Playing test sound...");
}

function playEffect(name) {
  const tones = soundEffects[name];
  if (!tones) {
    throw new Error(`The ${name} audio effect is not defined.`);
  }
  if (!resumeAudio() || isAudioMuted()) {
    return;
  }

  for (const tone of tones) {
    const playToneAtTime = () => {
      playTone(
        effectsGain,
        tone.frequency,
        tone.endFrequency,
        tone.duration,
        tone.type,
        tone.peak,
      );
    };
    if (tone.delay) {
      window.setTimeout(playToneAtTime, tone.delay);
    } else {
      playToneAtTime();
    }
  }
}

testSoundButton.addEventListener("click", playTestSound);

muteButton.addEventListener("click", () => {
  if (isAudioMuted()) {
    if (volume === 0) {
      volume = 1;
    }
    isMuted = false;
  } else {
    isMuted = true;
  }
  applyVolume();
});

volumeSlider.addEventListener("input", () => {
  volume = Number(volumeSlider.value) / 100;
  applyVolume();
});

volumeDownButton.addEventListener("click", () => {
  volume = Math.max(0, Math.round((volume - 0.1) * 100) / 100);
  applyVolume();
});

volumeUpButton.addEventListener("click", () => {
  volume = Math.min(1, Math.round((volume + 0.1) * 100) / 100);
  applyVolume();
});

loadSettings();
updateControls();

export const gameAudio = {
  playJump: () => playEffect("jump"),
  playLanding: () => playEffect("landing"),
  playRunning: () => playEffect("running"),
  playCoin: () => playEffect("coin"),
  playShield: () => playEffect("shield"),
  playSpeed: () => playEffect("speed"),
  playCollision: () => playEffect("collision"),
  playGameOver: () => playEffect("gameOver"),
  playMenu: () => playEffect("menu"),
  playCharacter: () => playEffect("character"),
  playStart: () => playEffect("start"),
  startMusic,
  stopMusic,
};
