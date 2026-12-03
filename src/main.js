const canvas = document.querySelector(".scene-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("A 2D canvas context is not available.");
}

function drawScene() {
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#11152e");
  sky.addColorStop(0.58, "#29294b");
  sky.addColorStop(1, "#e07b65");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  for (let index = 0; index < 90; index += 1) {
    const seed = Math.sin(index * 127.1) * 43758.5453;
    const fraction = seed - Math.floor(seed);
    const x = fraction * width;
    const y = ((index * 47.7) % (height * 0.62));
    const radius = index % 9 === 0 ? 1.6 : 0.8;

    context.globalAlpha = 0.35 + (index % 5) * 0.12;
    context.fillStyle = "#fff4d6";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  const horizon = height * 0.72;
  context.fillStyle = "#20233f";
  context.beginPath();
  context.moveTo(0, horizon);
  context.lineTo(width * 0.18, height * 0.52);
  context.lineTo(width * 0.38, horizon);
  context.lineTo(width * 0.61, height * 0.49);
  context.lineTo(width * 0.84, horizon);
  context.lineTo(width, height * 0.57);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  const ground = context.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, "#272744");
  ground.addColorStop(1, "#11182a");
  context.fillStyle = ground;
  context.fillRect(0, horizon, width, height - horizon);

  const portalX = width / 2;
  const portalY = height * 0.72;
  const portalRadius = Math.min(width * 0.19, height * 0.34);
  const glow = context.createRadialGradient(
    portalX,
    portalY - portalRadius * 0.75,
    portalRadius * 0.12,
    portalX,
    portalY - portalRadius * 0.55,
    portalRadius * 1.5,
  );
  glow.addColorStop(0, "#f7b76b55");
  glow.addColorStop(1, "#f7b76b00");
  context.fillStyle = glow;
  context.fillRect(portalX - portalRadius * 2, portalY - portalRadius * 2, portalRadius * 4, portalRadius * 3);

  context.lineWidth = 2;
  context.strokeStyle = "#f4bb83";
  context.shadowColor = "#ffb976";
  context.shadowBlur = 24;
  context.beginPath();
  context.ellipse(portalX, portalY, portalRadius * 0.68, portalRadius, 0, Math.PI, Math.PI * 2);
  context.stroke();
  context.shadowBlur = 0;
}

window.addEventListener("resize", drawScene);
drawScene();
