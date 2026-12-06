import { createAccountController } from "./account.js";
import { gameAudio } from "./audio.js";

const canvas = document.querySelector(".scene-canvas");
const scoreValue = document.querySelector("#score-value");
const scoreDisplay = document.querySelector(".score-display");
const gameOverScreen = document.querySelector(".game-over");
const finalScoreValue = document.querySelector("#final-score");
const finalCoinValue = document.querySelector("#final-coins");
const restartButton = document.querySelector(".restart-button");
const changeHeroButton = document.querySelector(".change-hero-button");
const startButton = document.querySelector("#start-button");
const titleContent = document.querySelector(".title-content");
const controlsHint = document.querySelector(".controls-hint");
const gameHud = document.querySelector(".game-hud");
const coinValue = document.querySelector("#coin-value");
const shieldStatus = document.querySelector("#shield-status");
const speedStatus = document.querySelector("#speed-status");
const dailyHudStatus = document.querySelector("#daily-hud-status");
const dailyChallengeDescription = document.querySelector("#daily-challenge-description");
const dailyChallengeProgressValue = document.querySelector("#daily-challenge-progress");
const characterButtons = [...document.querySelectorAll(".character-option")];
const colorButtons = [...document.querySelectorAll(".color-option")];

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

if (!(scoreValue instanceof HTMLElement)) {
  throw new Error("The score display could not be found.");
}

if (!(scoreDisplay instanceof HTMLElement) || !(gameHud instanceof HTMLElement)) {
  throw new Error("The game status displays could not be found.");
}

if (!(gameOverScreen instanceof HTMLElement)) {
  throw new Error("The game-over screen could not be found.");
}

if (!(finalScoreValue instanceof HTMLElement) || !(finalCoinValue instanceof HTMLElement)) {
  throw new Error("The final score displays could not be found.");
}

if (!(restartButton instanceof HTMLButtonElement) || !(changeHeroButton instanceof HTMLButtonElement)) {
  throw new Error("The game-over controls could not be found.");
}

if (!(startButton instanceof HTMLButtonElement) || !(titleContent instanceof HTMLElement)) {
  throw new Error("The game setup controls could not be found.");
}

if (!(controlsHint instanceof HTMLElement) || !(coinValue instanceof HTMLElement) ||
  !(shieldStatus instanceof HTMLElement) || !(speedStatus instanceof HTMLElement) ||
  !(dailyHudStatus instanceof HTMLElement)) {
  throw new Error("The in-game status displays could not be found.");
}

if (!(dailyChallengeDescription instanceof HTMLElement) || !(dailyChallengeProgressValue instanceof HTMLElement)) {
  throw new Error("The daily challenge display could not be found.");
}

if (characterButtons.length !== 8 || characterButtons.some((button) => !(button instanceof HTMLButtonElement))) {
  throw new Error("The character selection controls could not be found.");
}

if (colorButtons.length !== 10 || colorButtons.some((button) => !(button instanceof HTMLButtonElement))) {
  throw new Error("The color selection controls could not be found.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("A 2D canvas context is not available.");
}

const backgroundCanvas = document.createElement("canvas");
const backgroundContext = backgroundCanvas.getContext("2d");

if (!backgroundContext) {
  throw new Error("A 2D canvas context is not available for the background.");
}

const pressedKeys = new Set();
const movementKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Space", "KeyA", "KeyD", "KeyW", "KeyX"]);
const jumpKeys = new Set(["Space", "ArrowUp", "KeyW", "KeyX"]);
let sceneWidth = 0;
let sceneHeight = 0;
let pixelRatio = 1;
let playerX = 0;
let playerVelocityX = 0;
let jumpHeight = 0;
let jumpVelocity = 0;
let jumpsRemaining = 2;
let isGrounded = true;
let playerFacing = 1;
let isLyingDown = false;
let runAnimationTime = 0;
let selectedCharacter = "max";
let selectedColor = "#ed4b5c";
const characterStyles = {
  max: { pants: "#34435c", pack: "#394c66", armor: "#3d7890", trim: "#e7bd69", skin: "#efb98e", hair: "#bd874b" },
  lily: { pants: "#54445d", pack: "#765c77", armor: "#a86786", trim: "#f1c880", skin: "#efb98e", hair: "#5c3c4b" },
  "shadow-ninja": { pants: "#262b40", pack: "#34364c", armor: "#333951", trim: "#d7d9e8", skin: "#c98f6c", hair: "#252333" },
  leo: { pants: "#554331", pack: "#71503c", armor: "#b87838", trim: "#f1d176", skin: "#d49a6c", hair: "#4b3027" },
  ryan: { pants: "#414256", pack: "#64523e", armor: "#586d4c", trim: "#d3b36b", skin: "#c98f6c", hair: "#322b3c" },
  zoe: { pants: "#414256", pack: "#534267", armor: "#765b9a", trim: "#f1c880", skin: "#efb98e", hair: "#392c49" },
  astro: { pants: "#33465c", pack: "#3c5466", armor: "#47788b", trim: "#d6e8f1", skin: "#c98f6c", hair: "#322b3c" },
  melody: { pants: "#55435a", pack: "#62466b", armor: "#a15f8b", trim: "#f4d28a", skin: "#efb98e", hair: "#633b52" },
};
let lastFrameTime = 0;
let hasInitializedPlayer = false;
let obstacleLayoutWidth = 0;
let score = 0;
let isGameOver = false;
let isGameStarted = false;
let coins = 0;
let shieldActive = false;
let shieldUsed = false;
let shieldRemaining = 0;
let speedBoostRemaining = 0;
let speedBoostMultiplier = 1;
let runElapsed = 0;
let runSpeedMultiplier = 0.55;
let runStepTimer = 0;
let dailyChallengeProgress = 0;
let dailyBoostUnlocked = false;
let coinSpawnTimer = 0.7;
let powerUpSpawnTimer = 0.4;
let nextPowerUpIndex = 0;
const dailyChallengeTarget = 3 + (Math.floor(Date.now() / 86400000) % 3);
const obstacles = [];
const pickups = [];

function drawScene() {
  const { width, height } = canvas.getBoundingClientRect();
  sceneWidth = width;
  sceneHeight = height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  backgroundCanvas.width = canvas.width;
  backgroundCanvas.height = canvas.height;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const sky = backgroundContext.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#11152e");
  sky.addColorStop(0.58, "#29294b");
  sky.addColorStop(1, "#e07b65");
  backgroundContext.fillStyle = sky;
  backgroundContext.fillRect(0, 0, width, height);

  for (let index = 0; index < 90; index += 1) {
    const seed = Math.sin(index * 127.1) * 43758.5453;
    const fraction = seed - Math.floor(seed);
    const x = fraction * width;
    const y = ((index * 47.7) % (height * 0.62));
    const radius = index % 9 === 0 ? 1.6 : 0.8;

    backgroundContext.globalAlpha = 0.35 + (index % 5) * 0.12;
    backgroundContext.fillStyle = "#fff4d6";
    backgroundContext.beginPath();
    backgroundContext.arc(x, y, radius, 0, Math.PI * 2);
    backgroundContext.fill();
  }
  backgroundContext.globalAlpha = 1;

  const horizon = height * 0.72;
  backgroundContext.fillStyle = "#20233f";
  backgroundContext.beginPath();
  backgroundContext.moveTo(0, horizon);
  backgroundContext.lineTo(width * 0.18, height * 0.52);
  backgroundContext.lineTo(width * 0.38, horizon);
  backgroundContext.lineTo(width * 0.61, height * 0.49);
  backgroundContext.lineTo(width * 0.84, horizon);
  backgroundContext.lineTo(width, height * 0.57);
  backgroundContext.lineTo(width, height);
  backgroundContext.lineTo(0, height);
  backgroundContext.closePath();
  backgroundContext.fill();

  const ground = backgroundContext.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, "#272744");
  ground.addColorStop(1, "#11182a");
  backgroundContext.fillStyle = ground;
  backgroundContext.fillRect(0, horizon, width, height - horizon);

  const portalX = width / 2;
  const portalY = height * 0.72;
  const portalRadius = Math.min(width * 0.19, height * 0.34);
  const glow = backgroundContext.createRadialGradient(
    portalX,
    portalY - portalRadius * 0.75,
    portalRadius * 0.12,
    portalX,
    portalY - portalRadius * 0.55,
    portalRadius * 1.5,
  );
  glow.addColorStop(0, "#f7b76b55");
  glow.addColorStop(1, "#f7b76b00");
  backgroundContext.fillStyle = glow;
  backgroundContext.fillRect(portalX - portalRadius * 2, portalY - portalRadius * 2, portalRadius * 4, portalRadius * 3);

  backgroundContext.lineWidth = 2;
  backgroundContext.strokeStyle = "#f4bb83";
  backgroundContext.shadowColor = "#ffb976";
  backgroundContext.shadowBlur = 24;
  backgroundContext.beginPath();
  backgroundContext.ellipse(portalX, portalY, portalRadius * 0.68, portalRadius, 0, Math.PI, Math.PI * 2);
  backgroundContext.stroke();
  backgroundContext.shadowBlur = 0;

  if (!hasInitializedPlayer) {
    playerX = width * 0.74;
    hasInitializedPlayer = true;
  }

  if (obstacleLayoutWidth > 0 && obstacleLayoutWidth !== width) {
    const resizeRatio = width / obstacleLayoutWidth;
    playerX *= resizeRatio;
    for (const obstacle of obstacles) {
      obstacle.x *= resizeRatio;
    }
    for (const pickup of pickups) {
      pickup.x *= resizeRatio;
    }
  }

  const playerMargin = 24 * Math.min(height / 550, 1.15);
  playerX = Math.max(playerMargin, Math.min(playerX, width - playerMargin));
  if (obstacles.length === 0) {
    const startingPositions = getStartingObstaclePositions();
    const variants = [0, 1, 2, 3];
    for (let index = 0; index < startingPositions.length; index += 1) {
      obstacles.push({
        x: startingPositions[index],
        variant: variants[index],
        elapsed: 0,
        phase: index * 1.7,
        fallStarted: false,
        fallTime: 0,
        passedPlayer: startingPositions[index] < playerX,
        hitThisPass: false,
      });
    }
  }
  obstacleLayoutWidth = width;
  renderScene();
}

function getStartingObstaclePositions() {
  return [
    sceneWidth * 0.18,
    sceneWidth * 0.62,
    sceneWidth * 1.08,
    sceneWidth * 1.48,
  ];
}

function getObstacleSpacing(speed) {
  return Math.max(sceneWidth * 0.65, speed * 3);
}

function renderFrame(timestamp = 0) {
  const delta = Math.min((timestamp - lastFrameTime) / 1000, 1 / 30);
  lastFrameTime = timestamp;

  if (isGameStarted && !isGameOver) {
    updateGame(delta);
  }

  renderScene();
  window.requestAnimationFrame(renderFrame);
}

function updateGame(delta) {
  runElapsed += delta;
  runSpeedMultiplier = Math.min(1, 0.55 + runElapsed * 0.03);
  if (shieldRemaining > 0) {
    const previousShieldSecond = Math.ceil(shieldRemaining);
    shieldRemaining = Math.max(0, shieldRemaining - delta);
    const remainingShieldSecond = Math.ceil(shieldRemaining);
    if (remainingShieldSecond !== previousShieldSecond) {
      if (shieldRemaining === 0) {
        shieldActive = false;
        shieldUsed = true;
      }
      updateHud();
    }
  }

  if (speedBoostRemaining > 0) {
    speedBoostRemaining = Math.max(0, speedBoostRemaining - delta);
    if (speedBoostRemaining === 0) {
      speedBoostMultiplier = 1;
    }
    updateHud();
  }
  if (speedBoostRemaining === 0) {
    const speedLabel = runSpeedMultiplier < 1
      ? `Warming up · ${Math.round(runSpeedMultiplier * 100)}%`
      : "Normal";
    if (speedStatus.textContent !== speedLabel) {
      speedStatus.textContent = speedLabel;
    }
  }

  const scale = Math.min(sceneHeight / 550, 1.15);
  const moveDirection =
    Number(pressedKeys.has("ArrowRight") || pressedKeys.has("KeyD")) -
    Number(pressedKeys.has("ArrowLeft") || pressedKeys.has("KeyA"));
  const maxSpeed = 260 * scale * runSpeedMultiplier * speedBoostMultiplier;
  const acceleration = 1600 * scale * runSpeedMultiplier * speedBoostMultiplier;
  const friction = 1800 * scale;

  if (moveDirection !== 0) {
    playerVelocityX = Math.max(-maxSpeed, Math.min(maxSpeed, playerVelocityX + moveDirection * acceleration * delta));
    playerFacing = moveDirection;
  } else if (playerVelocityX !== 0) {
    const slowdown = friction * delta;
    playerVelocityX = Math.abs(playerVelocityX) <= slowdown
      ? 0
      : playerVelocityX - Math.sign(playerVelocityX) * slowdown;
  }

  if (Math.abs(playerVelocityX) > 20 && isGrounded && !isLyingDown) {
    runAnimationTime += delta * (6 + Math.min(Math.abs(playerVelocityX) / maxSpeed, 1) * 2);
    runStepTimer += delta;
    if (runStepTimer >= 0.34) {
      runStepTimer -= 0.34;
      gameAudio.playRunning();
    }
  } else {
    runStepTimer = 0;
  }

  playerX += playerVelocityX * delta;
  const playerMargin = 24 * scale;
  if (playerX < playerMargin || playerX > sceneWidth - playerMargin) {
    playerX = Math.max(playerMargin, Math.min(playerX, sceneWidth - playerMargin));
    playerVelocityX = 0;
  }

  if (!isGrounded) {
    jumpVelocity -= 1500 * scale * delta;
    jumpHeight += jumpVelocity * delta;
    if (jumpHeight <= 0 && jumpVelocity < 0) {
      jumpHeight = 0;
      jumpVelocity = 0;
      isGrounded = true;
      jumpsRemaining = 2;
      gameAudio.playLanding();
    }
  }

  const obstacleScale = Math.min(sceneHeight / 550, 1.15);
  const obstacleSpeed = 220 * obstacleScale * runSpeedMultiplier * speedBoostMultiplier;
  const obstacleSpacing = getObstacleSpacing(obstacleSpeed);
  for (const obstacle of obstacles) {
    obstacle.x -= obstacleSpeed * delta;
    if (obstacle.x < -48 * obstacleScale) {
      const lastObstacleX = Math.max(...obstacles.map(({ x }) => x));
      obstacle.x = lastObstacleX + obstacleSpacing;
      obstacle.variant = (obstacle.variant + 1) % 8;
      obstacle.elapsed = 0;
      obstacle.phase += 1.3;
      obstacle.fallStarted = false;
      obstacle.fallTime = 0;
      obstacle.passedPlayer = false;
      obstacle.hitThisPass = false;
    }

    obstacle.elapsed += delta;
    if (obstacle.variant === 7) {
      if (!obstacle.fallStarted && obstacle.x <= sceneWidth * 0.78) {
        obstacle.fallStarted = true;
      }
      if (obstacle.fallStarted) {
        obstacle.fallTime += delta;
      }
    }
  }

  coinSpawnTimer -= delta;
  if (coinSpawnTimer <= 0) {
    spawnCoinTrail(obstacleScale);
    coinSpawnTimer = 4.5;
  }

  powerUpSpawnTimer -= delta;
  if (powerUpSpawnTimer <= 0) {
    spawnPowerUp();
    powerUpSpawnTimer = 5;
  }

  updatePickups(delta, obstacleSpeed, obstacleScale);
  updateCollisions(obstacleScale);
}

function spawnCoinTrail(scale) {
  const heights = [54, 82, 110, 82, 54];
  const hasCoinsInPlay = pickups.some((pickup) => pickup.type === "coin");
  const startX = coins === 0 && !hasCoinsInPlay ? playerX + 150 * scale : sceneWidth;
  for (let index = 0; index < heights.length; index += 1) {
    pickups.push({
      type: "coin",
      x: startX + index * 44 * scale,
      height: heights[index],
      elapsed: 0,
    });
  }
}

function spawnPowerUp() {
  const types = ["shield", "speed", "bonus"];
  const scale = Math.min(sceneHeight / 550, 1.15);
  pickups.push({
    type: types[nextPowerUpIndex % types.length],
    x: nextPowerUpIndex === 0 ? playerX + 60 * scale : sceneWidth + 40,
    height: 74,
    elapsed: 0,
  });
  nextPowerUpIndex += 1;
}

function updatePickups(delta, speed, scale) {
  const playerBounds = getPlayerBounds(scale);
  const groundY = sceneHeight * 0.94;

  for (let index = pickups.length - 1; index >= 0; index -= 1) {
    const pickup = pickups[index];
    pickup.x -= speed * delta;
    pickup.elapsed += delta;
    const centerY = groundY - pickup.height * scale;
    const radius = (pickup.type === "coin" ? 11 : 16) * scale;
    const overlaps = playerBounds.left < pickup.x + radius &&
      playerBounds.right > pickup.x - radius &&
      playerBounds.top < centerY + radius &&
      playerBounds.bottom > centerY - radius;

    if (overlaps) {
      pickups.splice(index, 1);
      collectPickup(pickup.type);
    } else if (pickup.x < -radius) {
      pickups.splice(index, 1);
    }
  }
}

function collectPickup(type) {
  if (type === "coin") {
    gameAudio.playCoin();
    coins += 1;
    score += 1;
    dailyChallengeProgress += 1;
    if (!dailyBoostUnlocked && dailyChallengeProgress >= dailyChallengeTarget) {
      dailyBoostUnlocked = true;
      speedBoostMultiplier = 2;
      speedBoostRemaining = Math.max(speedBoostRemaining, 8);
    }
  } else if (type === "shield") {
    shieldActive = true;
    shieldUsed = false;
    shieldRemaining = 15;
    gameAudio.playShield();
  } else if (type === "speed") {
    speedBoostMultiplier = Math.max(speedBoostMultiplier, 1.6);
    speedBoostRemaining = Math.max(speedBoostRemaining, 5);
    gameAudio.playSpeed();
  } else if (type === "bonus") {
    gameAudio.playCoin();
    score += 10;
  }

  scoreValue.textContent = String(score);
  updateHud();
}

function updateHud() {
  coinValue.textContent = String(coins);
  shieldStatus.textContent = shieldActive
    ? `Invisible · ${Math.ceil(shieldRemaining)}s`
    : shieldUsed ? "Expired" : "Not active";
  speedStatus.textContent = speedBoostRemaining > 0
    ? `Level ${dailyBoostUnlocked ? 2 : 1} · ${Math.ceil(speedBoostRemaining)}s`
    : isGameStarted && runSpeedMultiplier < 1
      ? `Warming up · ${Math.round(runSpeedMultiplier * 100)}%`
      : "Normal";
  dailyHudStatus.textContent = dailyBoostUnlocked
    ? "Complete"
    : `${dailyChallengeProgress}/${dailyChallengeTarget} coins`;
  dailyChallengeDescription.textContent = dailyBoostUnlocked
    ? "Complete — level 2 speed boost activated!"
    : `Collect ${dailyChallengeTarget} coins in one run to activate a level 2 speed boost.`;
  dailyChallengeProgressValue.textContent = `${Math.min(dailyChallengeProgress, dailyChallengeTarget)}/${dailyChallengeTarget} coins`;
}

function getPlayerBounds(scale) {
  const groundY = sceneHeight * 0.94;
  const playerHeight = isGrounded && isLyingDown ? 48 * scale : 96 * scale;
  return {
    left: playerX - 23 * scale,
    right: playerX + 23 * scale,
    top: groundY - jumpHeight - playerHeight,
    bottom: groundY - jumpHeight - 2 * scale,
  };
}

function updateCollisions(scale) {
  const playerBounds = getPlayerBounds(scale);
  const groundY = sceneHeight * 0.94;
  for (const obstacle of obstacles) {
    const obstacleBounds = getObstacleBounds(obstacle, groundY, scale);
    if (!obstacle.passedPlayer && obstacleBounds.right < playerBounds.left) {
      obstacle.passedPlayer = true;
      if (!obstacle.hitThisPass) {
        score += 1;
        scoreValue.textContent = String(score);
      }
    }

    const overlaps = playerBounds.left < obstacleBounds.right &&
      playerBounds.right > obstacleBounds.left &&
      playerBounds.top < obstacleBounds.bottom &&
      playerBounds.bottom > obstacleBounds.top;

    if (!overlaps) {
      continue;
    }

    const isFirstCollision = !obstacle.hitThisPass;
    obstacle.hitThisPass = true;
    if (isFirstCollision) {
      gameAudio.playCollision();
    }
    if (shieldActive) {
      continue;
    }
    endGame();
    return;
  }
}

function renderScene() {
  const scale = Math.min(sceneHeight / 550, 1.15);
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  context.drawImage(backgroundCanvas, 0, 0, sceneWidth, sceneHeight);
  const groundY = sceneHeight * 0.94;
  for (const obstacle of obstacles) {
    drawObstacle(obstacle, groundY, scale);
  }
  for (const pickup of pickups) {
    drawPickup(pickup, groundY, scale);
  }
  drawPlayerShadow(playerX, groundY, scale, jumpHeight);
  context.save();
  context.globalAlpha = shieldActive ? 0.2 : 1;
  drawPlayer(
    playerX,
    groundY - jumpHeight,
    scale,
    playerFacing,
    isLyingDown,
    Math.abs(playerVelocityX) > 20 && isGrounded,
    runAnimationTime,
    selectedCharacter,
    selectedColor,
  );
  context.restore();
  if (shieldActive) {
    context.save();
    context.strokeStyle = "#8ee4ff";
    context.lineWidth = 3 * scale;
    context.shadowColor = "#65d8ff";
    context.shadowBlur = 18 * scale;
    context.beginPath();
    context.arc(playerX, groundY - jumpHeight - 48 * scale, 34 * scale, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}

function drawPickup(pickup, groundY, scale) {
  const y = groundY - pickup.height * scale + Math.sin(pickup.elapsed * 4) * 4 * scale;
  const colors = {
    coin: "#ffd85e",
    shield: "#71d7ff",
    speed: "#ff9c54",
    bonus: "#be8bff",
  };

  context.save();
  context.translate(pickup.x, y);
  context.scale(scale, scale);
  context.shadowColor = colors[pickup.type];
  context.shadowBlur = 14;
  context.fillStyle = colors[pickup.type];
  context.strokeStyle = "#fff4d6";
  context.lineWidth = 2;

  if (pickup.type === "coin") {
    context.beginPath();
    context.arc(0, 0, 10, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = "#a76b25";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 0, 3, 7, 0, 0, Math.PI * 2);
    context.stroke();
  } else if (pickup.type === "shield") {
    context.beginPath();
    context.moveTo(0, -14);
    context.lineTo(12, -9);
    context.lineTo(10, 5);
    context.lineTo(0, 14);
    context.lineTo(-10, 5);
    context.lineTo(-12, -9);
    context.closePath();
    context.fill();
    context.stroke();
  } else if (pickup.type === "speed") {
    context.beginPath();
    context.moveTo(2, -15);
    context.lineTo(-9, 2);
    context.lineTo(-1, 2);
    context.lineTo(-4, 15);
    context.lineTo(9, -3);
    context.lineTo(1, -3);
    context.closePath();
    context.fill();
    context.stroke();
  } else {
    context.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const angle = -Math.PI / 2 + point * Math.PI / 5;
      const radius = point % 2 === 0 ? 14 : 6;
      const x = Math.cos(angle) * radius;
      const yOffset = Math.sin(angle) * radius;
      if (point === 0) {
        context.moveTo(x, yOffset);
      } else {
        context.lineTo(x, yOffset);
      }
    }
    context.closePath();
    context.fill();
    context.stroke();
  }

  context.restore();
}

function getObstacleBounds(obstacle, groundY, scale) {
  if (obstacle.variant === 4) {
    const centerY = groundY - 38 * scale +
      Math.sin(obstacle.elapsed * 3.2 + obstacle.phase) * 16 * scale;
    return {
      left: obstacle.x - 26 * scale,
      right: obstacle.x + 26 * scale,
      top: centerY - 25 * scale,
      bottom: centerY + 25 * scale,
    };
  }

  if (obstacle.variant === 5) {
    const centerY = groundY - 32 * scale;
    return {
      left: obstacle.x - 34 * scale,
      right: obstacle.x + 34 * scale,
      top: centerY - 34 * scale,
      bottom: centerY + 34 * scale,
    };
  }

  if (obstacle.variant === 6) {
    return {
      left: obstacle.x - 25 * scale,
      right: obstacle.x + 25 * scale,
      top: groundY - 68 * scale,
      bottom: groundY,
    };
  }

  if (obstacle.variant === 7) {
    const fallProgress = obstacle.fallStarted
      ? Math.min(obstacle.fallTime / 0.9, 1)
      : 0;
    const centerY = groundY - (170 - fallProgress * 130) * scale;
    return {
      left: obstacle.x - 25 * scale,
      right: obstacle.x + 25 * scale,
      top: centerY - 23 * scale,
      bottom: centerY + 23 * scale,
    };
  }

  if (obstacle.variant === 1) {
    return {
      left: obstacle.x - 27 * scale,
      right: obstacle.x + 27 * scale,
      top: groundY - 50 * scale,
      bottom: groundY,
    };
  }

  if (obstacle.variant === 2) {
    return {
      left: obstacle.x - 23 * scale,
      right: obstacle.x + 23 * scale,
      top: groundY - 82 * scale,
      bottom: groundY,
    };
  }

  if (obstacle.variant === 3) {
    return {
      left: obstacle.x - 30 * scale,
      right: obstacle.x + 30 * scale,
      top: groundY - 126 * scale,
      bottom: groundY - 86 * scale,
    };
  }

  return {
    left: obstacle.x - 25 * scale,
    right: obstacle.x + 25 * scale,
    top: groundY - 42 * scale,
    bottom: groundY,
  };
}

function drawObstacle(obstacle, groundY, scale) {
  const x = obstacle.x;

  if (obstacle.variant >= 4) {
    drawAnimatedObstacle(obstacle, groundY, scale);
    return;
  }

  context.save();
  context.translate(x, groundY);
  context.scale(scale, scale);

  context.fillStyle = "#0c112080";
  context.beginPath();
  context.ellipse(0, 0, obstacle.variant === 3 ? 29 : 26, 5, 0, 0, Math.PI * 2);
  context.fill();

  if (obstacle.variant === 1) {
    context.translate(0, 0);
    context.fillStyle = "#4c536e";
    context.beginPath();
    context.roundRect(-27, -50, 54, 48, 5);
    context.fill();
    context.strokeStyle = "#98a8c7";
    context.lineWidth = 3;
    context.stroke();

    context.fillStyle = "#f1ae72";
    context.fillRect(-18, -40, 36, 5);
    context.fillStyle = "#20263d";
    context.beginPath();
    context.arc(-14, -22, 3.5, 0, Math.PI * 2);
    context.arc(14, -22, 3.5, 0, Math.PI * 2);
    context.fill();
  } else if (obstacle.variant === 2) {
    context.fillStyle = "#30384f";
    context.beginPath();
    context.moveTo(-23, -2);
    context.lineTo(-23, -82);
    context.lineTo(23, -82);
    context.lineTo(23, -2);
    context.closePath();
    context.fill();
    context.strokeStyle = "#9badd0";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(-16, -74);
    context.lineTo(-16, -10);
    context.moveTo(16, -74);
    context.lineTo(16, -10);
    context.moveTo(-16, -42);
    context.lineTo(16, -42);
    context.stroke();
    context.fillStyle = "#d6a05f";
    context.beginPath();
    context.moveTo(-23, -82);
    context.lineTo(-23, -94);
    context.lineTo(-12, -82);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(23, -82);
    context.lineTo(23, -94);
    context.lineTo(12, -82);
    context.closePath();
    context.fill();
  } else if (obstacle.variant === 3) {
    context.fillStyle = "#31374f";
    context.beginPath();
    context.moveTo(-30, -104);
    context.quadraticCurveTo(-20, -128, 0, -126);
    context.quadraticCurveTo(22, -128, 30, -104);
    context.quadraticCurveTo(22, -84, 0, -86);
    context.quadraticCurveTo(-22, -84, -30, -104);
    context.closePath();
    context.fill();
    context.fillStyle = "#7ad1c7";
    context.beginPath();
    context.arc(-9, -105, 4, 0, Math.PI * 2);
    context.arc(9, -105, 4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#f0b477";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-18, -84);
    context.quadraticCurveTo(-27, -72, -36, -78);
    context.moveTo(18, -84);
    context.quadraticCurveTo(27, -72, 36, -78);
    context.stroke();
  } else {
    context.fillStyle = "#5a4a63";
    context.beginPath();
    context.moveTo(-25, -3);
    context.lineTo(-20, -24);
    context.lineTo(-10, -12);
    context.lineTo(-3, -42);
    context.lineTo(7, -18);
    context.lineTo(17, -31);
    context.lineTo(25, -3);
    context.closePath();
    context.fill();
    context.strokeStyle = "#dfa09b";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-20, -24);
    context.lineTo(-10, -12);
    context.lineTo(-3, -42);
    context.lineTo(7, -18);
    context.lineTo(17, -31);
    context.stroke();
  }

  context.restore();
}

function drawAnimatedObstacle(obstacle, groundY, scale) {
  context.save();
  context.translate(obstacle.x, groundY);
  context.scale(scale, scale);

  if (obstacle.variant === 4) {
    const bob = Math.sin(obstacle.elapsed * 3.2 + obstacle.phase) * 16;
    const centerY = -38 + bob;
    context.fillStyle = "#0c112080";
    context.beginPath();
    context.ellipse(0, 0, 27, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.translate(0, centerY);
    context.rotate(obstacle.elapsed * 3.5);
    context.shadowColor = "#ff557a";
    context.shadowBlur = 18;
    context.fillStyle = "#fb5b78";
    for (let tooth = 0; tooth < 12; tooth += 1) {
      context.rotate(Math.PI / 6);
      context.beginPath();
      context.moveTo(-5, -17);
      context.lineTo(0, -30);
      context.lineTo(5, -17);
      context.closePath();
      context.fill();
    }
    context.shadowBlur = 0;
    context.fillStyle = "#ffd1d8";
    context.beginPath();
    context.arc(0, 0, 19, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#b92f58";
    context.beginPath();
    context.arc(0, 0, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#4a2946";
    context.beginPath();
    context.arc(0, 0, 4, 0, Math.PI * 2);
    context.fill();
    context.restore();
  } else if (obstacle.variant === 5) {
    const centerY = -32;
    context.fillStyle = "#0c112080";
    context.beginPath();
    context.ellipse(0, 0, 29, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.translate(0, centerY);
    context.rotate(obstacle.elapsed * 2.4 + obstacle.phase);
    context.shadowColor = "#aa78ff";
    context.shadowBlur = 18;
    context.fillStyle = "#a779ff";
    context.beginPath();
    context.roundRect(-8, -31, 16, 62, 7);
    context.roundRect(-31, -8, 62, 16, 7);
    context.fill();
    context.fillStyle = "#f4eaff";
    context.beginPath();
    context.arc(0, 0, 9, 0, Math.PI * 2);
    context.fill();
    context.restore();
  } else if (obstacle.variant === 6) {
    const flicker = Math.sin(obstacle.elapsed * 13 + obstacle.phase);
    const height = 60 + flicker * 7;
    context.fillStyle = "#0c112080";
    context.beginPath();
    context.ellipse(0, 0, 27, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.shadowColor = "#ff6b35";
    context.shadowBlur = 22;
    context.fillStyle = "#f04b36";
    context.beginPath();
    context.moveTo(-24, 0);
    context.quadraticCurveTo(-31, -height * 0.52, -10, -height);
    context.quadraticCurveTo(-8, -height * 0.57, 0, -height * 0.7);
    context.quadraticCurveTo(8, -height * 1.05, 22, -height * 0.42);
    context.quadraticCurveTo(31, -height * 0.18, 24, 0);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#ffd45f";
    context.beginPath();
    context.moveTo(-13, 0);
    context.quadraticCurveTo(-18, -height * 0.38, -4, -height * 0.72);
    context.quadraticCurveTo(-2, -height * 0.4, 4, -height * 0.48);
    context.quadraticCurveTo(15, -height * 0.34, 13, 0);
    context.closePath();
    context.fill();
  } else {
    const fallProgress = obstacle.fallStarted
      ? Math.min(obstacle.fallTime / 0.9, 1)
      : 0;
    const centerY = -(170 - fallProgress * 130);
    context.fillStyle = "#0c112080";
    context.beginPath();
    context.ellipse(0, 0, 29, 5, 0, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.translate(0, centerY);
    context.rotate(Math.sin(obstacle.elapsed * 2 + obstacle.phase) * 0.12);
    context.shadowColor = "#ffb84e";
    context.shadowBlur = 16;
    context.fillStyle = "#d27850";
    context.beginPath();
    context.moveTo(-23, -8);
    context.lineTo(-18, -21);
    context.lineTo(-5, -25);
    context.lineTo(13, -20);
    context.lineTo(24, -7);
    context.lineTo(19, 14);
    context.lineTo(4, 22);
    context.lineTo(-15, 17);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "#ffc17a";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-12, -14);
    context.lineTo(-4, -8);
    context.lineTo(3, -17);
    context.moveTo(6, 8);
    context.lineTo(15, 2);
    context.stroke();
    context.restore();
  }

  context.restore();
}

function drawPlayerShadow(x, groundY, scale, height) {
  const shadowScale = Math.max(0.35, 1 - height / (180 * scale));

  context.save();
  context.translate(x, groundY);
  context.scale(scale * shadowScale, scale * shadowScale);
  context.fillStyle = `rgba(12, 17, 34, ${Math.max(0.2, 0.5 - height / (500 * scale))})`;
  context.beginPath();
  context.ellipse(0, 0, 20, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPlayer(x, baseline, scale, facing, lyingDown, isRunning, animationTime, character, color) {
  const colors = { ...characterStyles[character], cape: color, armor: color };
  const stride = isRunning && !lyingDown ? Math.sin(animationTime) * 6 : 0;
  const armSwing = isRunning && !lyingDown ? Math.sin(animationTime) * 7 : 0;
  const bob = isRunning && !lyingDown ? Math.abs(Math.sin(animationTime)) * 2 : 0;

  context.save();
  context.translate(x, baseline - bob);
  context.scale(scale * facing * (lyingDown ? 1.35 : 1), scale * (lyingDown ? 0.5 : 1));

  context.fillStyle = colors.cape;
  context.beginPath();
  context.moveTo(-10, -67);
  context.lineTo(7, -68);
  context.lineTo(17, -45);
  context.lineTo(12, -22);
  context.lineTo(-17, -27);
  context.lineTo(-20, -50);
  context.closePath();
  context.fill();

  context.fillStyle = colors.pants;
  context.beginPath();
  context.moveTo(-10, -39);
  context.lineTo(5, -42);
  context.lineTo(12, -20);
  context.lineTo(8, -5);
  context.lineTo(1 + stride, -5);
  context.lineTo(-1 + stride, -24);
  context.lineTo(-8 - stride, -12);
  context.lineTo(-8 - stride, -5);
  context.lineTo(-16 - stride, -5);
  context.lineTo(-15, -17);
  context.closePath();
  context.fill();

  context.fillStyle = "#11182a";
  context.beginPath();
  context.moveTo(-16 - stride, -7);
  context.lineTo(-8 - stride, -7);
  context.lineTo(-7 - stride, -2);
  context.lineTo(-19 - stride, -2);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(1 + stride, -7);
  context.lineTo(9 + stride, -7);
  context.lineTo(13 + stride, -2);
  context.lineTo(1 + stride, -2);
  context.closePath();
  context.fill();

  context.fillStyle = colors.pack;
  context.beginPath();
  context.roundRect(-17, -67, 13, 25, 4);
  context.fill();
  context.strokeStyle = colors.trim;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-11, -63);
  context.lineTo(-10, -44);
  context.stroke();

  context.fillStyle = colors.armor;
  context.beginPath();
  context.moveTo(-10, -69);
  context.lineTo(6, -70);
  context.lineTo(14, -48);
  context.lineTo(8, -39);
  context.lineTo(-10, -39);
  context.lineTo(-15, -48);
  context.closePath();
  context.fill();

  context.strokeStyle = colors.trim;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-8, -67);
  context.lineTo(2, -43);
  context.moveTo(-3, -56);
  context.lineTo(7, -59);
  context.stroke();

  context.fillStyle = colors.skin;
  context.beginPath();
  context.moveTo(9, -65);
  context.lineTo(15 + armSwing, -61);
  context.lineTo(20 + armSwing, -51);
  context.lineTo(17 + armSwing, -48);
  context.lineTo(10, -56);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(-12, -64);
  context.lineTo(-18 - armSwing, -61);
  context.lineTo(-23 - armSwing, -52);
  context.lineTo(-20 - armSwing, -49);
  context.lineTo(-13, -56);
  context.closePath();
  context.fill();

  context.fillStyle = colors.trim;
  context.beginPath();
  context.moveTo(-6, -72);
  context.lineTo(4, -72);
  context.lineTo(0, -63);
  context.lineTo(-18 - armSwing, -55);
  context.lineTo(-20 - armSwing, -59);
  context.lineTo(-8, -66);
  context.closePath();
  context.fill();

  context.fillStyle = colors.skin;
  context.beginPath();
  context.arc(-1, -82, 9, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = colors.hair;
  context.beginPath();
  context.moveTo(-10, -82);
  context.quadraticCurveTo(-10, -96, 1, -94);
  context.quadraticCurveTo(10, -92, 8, -82);
  context.lineTo(3, -86);
  context.lineTo(-2, -84);
  context.lineTo(-8, -78);
  context.closePath();
  context.fill();

  context.fillStyle = "#34324d";
  context.beginPath();
  context.arc(2, -82, 1.1, 0, Math.PI * 2);
  context.fill();

  if (character === "max") {
    context.strokeStyle = "#80563a";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(17 + armSwing, -50);
    context.lineTo(25 + armSwing, -38);
    context.stroke();
    context.fillStyle = "#c8d7e5";
    context.strokeStyle = colors.trim;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(18 + armSwing, -62, 17, 12, 3);
    context.fill();
    context.stroke();
  } else if (character === "shadow-ninja") {
    context.fillStyle = colors.trim;
    context.beginPath();
    context.roundRect(-8, -80, 17, 5, 2);
    context.fill();
  } else if (character === "astro") {
    context.strokeStyle = colors.trim;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(-1, -83, 12, Math.PI, Math.PI * 2);
    context.lineTo(11, -78);
    context.lineTo(-13, -78);
    context.closePath();
    context.stroke();
  } else if (character === "lily" || character === "melody") {
    context.fillStyle = colors.trim;
    context.beginPath();
    context.arc(-9, -91, 3, 0, Math.PI * 2);
    context.arc(-5, -91, 3, 0, Math.PI * 2);
    context.arc(-7, -94, 3, 0, Math.PI * 2);
    context.arc(-7, -88, 3, 0, Math.PI * 2);
    context.fill();
  } else if (character === "leo") {
    context.fillStyle = colors.trim;
    context.beginPath();
    context.moveTo(-8, -88);
    context.lineTo(-12, -97);
    context.lineTo(-3, -92);
    context.lineTo(2, -98);
    context.lineTo(4, -90);
    context.closePath();
    context.fill();
  } else if (character === "zoe") {
    context.fillStyle = colors.trim;
    context.beginPath();
    context.arc(-9, -92, 3, 0, Math.PI * 2);
    context.arc(-3, -92, 3, 0, Math.PI * 2);
    context.arc(-6, -89, 2, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = "#76563d";
    context.strokeStyle = colors.trim;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(22 + armSwing, -57, 12, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = colors.trim;
    context.beginPath();
    context.arc(22 + armSwing, -57, 4, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

function selectCharacter(character, persist = true) {
  selectedCharacter = character;
  for (const button of characterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.character === character));
  }
  if (persist) {
    gameAudio.playCharacter();
    void account.savePlayerSettings({ character, costume: selectedColor });
  }
  renderScene();
}

function selectColor(color, value, persist = true) {
  selectedColor = value;
  for (const button of colorButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.color === color));
  }
  if (persist) {
    gameAudio.playMenu();
    void account.savePlayerSettings({ character: selectedCharacter, costume: value });
  }
  renderScene();
}

function handleKeyDown(event) {
  if (!isGameStarted) {
    return;
  }

  if (isGameOver) {
    const isRestartKey = event.code === "KeyR" ||
      (event.code === "Enter" && event.target !== restartButton);
    if (isRestartKey && !event.repeat) {
      event.preventDefault();
      restartGame();
    }
    return;
  }

  if (!movementKeys.has(event.code)) {
    return;
  }

  event.preventDefault();
  if (event.code === "ArrowDown" && isGrounded) {
    isLyingDown = true;
  }
  if (!event.repeat && jumpKeys.has(event.code) && jumpsRemaining > 0) {
    jumpsRemaining -= 1;
    isGrounded = false;
    isLyingDown = false;
    const jumpPower = event.code === "KeyX" ? 760 : 560;
    jumpVelocity = jumpPower * Math.min(sceneHeight / 550, 1.15);
    gameAudio.playJump();
  }
  pressedKeys.add(event.code);
}

function handleKeyUp(event) {
  pressedKeys.delete(event.code);
  if (event.code === "ArrowDown") {
    isLyingDown = false;
  }
}

function endGame() {
  isGameOver = true;
  gameAudio.playGameOver();
  gameAudio.stopMusic();
  pressedKeys.clear();
  isLyingDown = false;
  finalScoreValue.textContent = String(score);
  finalCoinValue.textContent = String(coins);
  void account.saveGameRun({
    score,
    coins,
    character: selectedCharacter,
    costume: selectedColor,
  });
  gameOverScreen.hidden = false;
  restartButton.focus();
}

function resetRun() {
  score = 0;
  coins = 0;
  dailyChallengeProgress = 0;
  dailyBoostUnlocked = false;
  shieldActive = false;
  shieldUsed = false;
  shieldRemaining = 0;
  speedBoostRemaining = 0;
  speedBoostMultiplier = 1;
  runElapsed = 0;
  runSpeedMultiplier = 0.55;
  runStepTimer = 0;
  coinSpawnTimer = 0.7;
  powerUpSpawnTimer = 0.4;
  nextPowerUpIndex = 0;
  scoreValue.textContent = "0";
  pickups.length = 0;
  playerX = sceneWidth * 0.74;
  playerVelocityX = 0;
  jumpHeight = 0;
  jumpVelocity = 0;
  jumpsRemaining = 2;
  isGrounded = true;
  playerFacing = 1;
  isLyingDown = false;
  runAnimationTime = 0;
  pressedKeys.clear();

  const startingPositions = getStartingObstaclePositions();
  const variants = [0, 1, 2, 3];
  for (let index = 0; index < obstacles.length; index += 1) {
    obstacles[index].x = startingPositions[index];
    obstacles[index].variant = variants[index];
    obstacles[index].elapsed = 0;
    obstacles[index].phase = index * 1.7;
    obstacles[index].fallStarted = false;
    obstacles[index].fallTime = 0;
    obstacles[index].passedPlayer = startingPositions[index] < playerX;
    obstacles[index].hitThisPass = false;
  }

  updateHud();
}

function startGame() {
  if (isGameStarted) {
    return;
  }

  resetRun();
  gameAudio.startMusic();
  gameAudio.playStart();
  isGameStarted = true;
  updateHud();
  titleContent.hidden = true;
  scoreDisplay.hidden = false;
  gameHud.hidden = false;
  controlsHint.hidden = false;
  startButton.disabled = true;
  for (const button of characterButtons) {
    button.disabled = true;
  }
  for (const button of colorButtons) {
    button.disabled = true;
  }
  startButton.blur();
  renderScene();
}

function returnToSetup() {
  gameAudio.stopMusic();
  gameAudio.playMenu();
  resetRun();
  isGameStarted = false;
  isGameOver = false;
  gameOverScreen.hidden = true;
  titleContent.hidden = false;
  scoreDisplay.hidden = true;
  gameHud.hidden = true;
  controlsHint.hidden = true;
  startButton.disabled = false;
  for (const button of characterButtons) {
    button.disabled = false;
  }
  for (const button of colorButtons) {
    button.disabled = false;
  }
  changeHeroButton.blur();
  renderScene();
}

function restartGame() {
  resetRun();
  gameAudio.startMusic();
  gameAudio.playStart();
  isGameStarted = true;
  isGameOver = false;
  gameOverScreen.hidden = true;
  restartButton.blur();
  renderScene();
}

for (const button of characterButtons) {
  const character = button.dataset.character;
  if (!character) {
    throw new Error("A character selection is missing its character value.");
  }
  button.addEventListener("click", () => selectCharacter(character));
}

const colorValues = {
  red: "#ed4b5c",
  white: "#f1f3fa",
  black: "#242638",
  pink: "#ec78ae",
  violet: "#9b70e8",
  sandal: "#c99a6e",
  blue: "#4b8ff0",
  orange: "#f18b45",
  yellow: "#f1ca4c",
  brown: "#8a5a3b",
};

for (const button of colorButtons) {
  const color = button.dataset.color;
  const value = color ? colorValues[color] : undefined;
  if (!color || !value) {
    throw new Error("A color selection has an unsupported color value.");
  }
  button.addEventListener("click", () => selectColor(color, value));
}

const account = createAccountController({
  onSettingsLoaded: ({ character, costume }) => {
    if (character) {
      selectCharacter(character, false);
    }
    const colorEntry = Object.entries(colorValues).find(([, value]) => value === costume);
    if (colorEntry) {
      selectColor(colorEntry[0], costume, false);
    }
  },
});

restartButton.addEventListener("click", restartGame);
changeHeroButton.addEventListener("click", returnToSetup);
startButton.addEventListener("click", startGame);
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  pressedKeys.clear();
  isLyingDown = false;
});
window.addEventListener("resize", drawScene);
updateHud();
drawScene();
window.requestAnimationFrame(renderFrame);
