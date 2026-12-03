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

  drawPlayer(width * 0.74, height * 0.94, Math.min(height / 550, 1.15));
}

function drawPlayer(x, baseline, scale) {
  context.save();
  context.translate(x, baseline);
  context.scale(scale, scale);

  context.fillStyle = "#0c112080";
  context.beginPath();
  context.ellipse(0, 0, 20, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#303956";
  context.beginPath();
  context.moveTo(-10, -39);
  context.lineTo(5, -42);
  context.lineTo(12, -20);
  context.lineTo(8, -5);
  context.lineTo(1, -5);
  context.lineTo(-1, -24);
  context.lineTo(-8, -12);
  context.lineTo(-8, -5);
  context.lineTo(-16, -5);
  context.lineTo(-15, -17);
  context.closePath();
  context.fill();

  context.fillStyle = "#11182a";
  context.beginPath();
  context.moveTo(-16, -7);
  context.lineTo(-8, -7);
  context.lineTo(-7, -2);
  context.lineTo(-19, -2);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(1, -7);
  context.lineTo(9, -7);
  context.lineTo(13, -2);
  context.lineTo(1, -2);
  context.closePath();
  context.fill();

  context.fillStyle = "#344663";
  context.beginPath();
  context.roundRect(-17, -67, 13, 25, 4);
  context.fill();
  context.strokeStyle = "#73819d";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-11, -63);
  context.lineTo(-10, -44);
  context.stroke();

  context.fillStyle = "#4cb9ae";
  context.beginPath();
  context.moveTo(-10, -69);
  context.lineTo(6, -70);
  context.lineTo(14, -48);
  context.lineTo(8, -39);
  context.lineTo(-10, -39);
  context.lineTo(-15, -48);
  context.closePath();
  context.fill();

  context.fillStyle = "#f4bc86";
  context.beginPath();
  context.moveTo(9, -65);
  context.lineTo(15, -61);
  context.lineTo(20, -51);
  context.lineTo(17, -48);
  context.lineTo(10, -56);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(-12, -64);
  context.lineTo(-18, -61);
  context.lineTo(-23, -52);
  context.lineTo(-20, -49);
  context.lineTo(-13, -56);
  context.closePath();
  context.fill();

  context.fillStyle = "#f08c69";
  context.beginPath();
  context.moveTo(-6, -72);
  context.lineTo(4, -72);
  context.lineTo(0, -63);
  context.lineTo(-18, -55);
  context.lineTo(-20, -59);
  context.lineTo(-8, -66);
  context.closePath();
  context.fill();

  context.fillStyle = "#efb98e";
  context.beginPath();
  context.arc(-1, -82, 9, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#25243a";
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

  context.restore();
}

window.addEventListener("resize", drawScene);
drawScene();
