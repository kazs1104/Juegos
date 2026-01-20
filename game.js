const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const world = {
  width: 2000,
  height: 1200,
};

const player = {
  x: 400,
  y: 600,
  radius: 12,
  speed: 140,
};

const camera = {
  x: 0,
  y: 0,
};

const keys = new Set();

const dirtRoad = {
  x: 360,
  y: 100,
  width: 120,
  height: 1000,
};

const asphaltRoad = {
  x: 360,
  y: 520,
  width: 600,
  height: 90,
};

const door = {
  x: asphaltRoad.x + asphaltRoad.width - 40,
  y: asphaltRoad.y - 10,
  width: 36,
  height: 110,
};

const trees = [];
const bushes = [];

const seeded = (seed) => {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
};

const rng = seeded(42);

for (let i = 0; i < 90; i += 1) {
  const side = rng() > 0.5 ? 1 : -1;
  const offset = 120 + rng() * 500;
  const y = 80 + rng() * (world.height - 160);
  const x = dirtRoad.x + dirtRoad.width / 2 + side * offset;
  trees.push({ x, y, size: 24 + rng() * 20 });
}

for (let i = 0; i < 60; i += 1) {
  const y = 120 + rng() * (world.height - 240);
  const x = 80 + rng() * (world.width - 160);
  if (
    x > dirtRoad.x - 60 &&
    x < dirtRoad.x + dirtRoad.width + 60 &&
    y > dirtRoad.y - 60 &&
    y < dirtRoad.y + dirtRoad.height + 60
  ) {
    continue;
  }
  bushes.push({ x, y, size: 10 + rng() * 12 });
}

let pixelRatio = window.devicePixelRatio || 1;

const resize = () => {
  pixelRatio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * pixelRatio;
  canvas.height = window.innerHeight * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
};

resize();
window.addEventListener("resize", resize);

window.addEventListener("keydown", (event) => {
  keys.add(event.key.toLowerCase());
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

let lastTime = performance.now();

const update = (delta) => {
  let dx = 0;
  let dy = 0;

  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;

  const length = Math.hypot(dx, dy) || 1;
  const speed = player.speed * (delta / 1000);

  player.x += (dx / length) * speed;
  player.y += (dy / length) * speed;

  player.x = clamp(player.x, 40, world.width - 40);
  player.y = clamp(player.y, 40, world.height - 40);

  camera.x = clamp(player.x - window.innerWidth / 2, 0, world.width - window.innerWidth);
  camera.y = clamp(player.y - window.innerHeight / 2, 0, world.height - window.innerHeight);
};

const drawBackground = () => {
  ctx.fillStyle = "#2b3b22";
  ctx.fillRect(0, 0, world.width, world.height);

  ctx.fillStyle = "#7e6b4f";
  ctx.fillRect(dirtRoad.x, dirtRoad.y, dirtRoad.width, dirtRoad.height);

  ctx.fillStyle = "#444b52";
  ctx.fillRect(asphaltRoad.x, asphaltRoad.y, asphaltRoad.width, asphaltRoad.height);

  ctx.fillStyle = "#505861";
  ctx.fillRect(asphaltRoad.x, asphaltRoad.y + asphaltRoad.height * 0.5 - 5, asphaltRoad.width, 10);

  ctx.fillStyle = "#8a6c2f";
  ctx.fillRect(door.x, door.y, door.width, door.height);
  ctx.fillStyle = "#3c2a11";
  ctx.fillRect(door.x + 8, door.y + 12, door.width - 16, door.height - 24);
  ctx.fillStyle = "#d4c7a0";
  ctx.beginPath();
  ctx.arc(door.x + door.width - 10, door.y + door.height / 2, 4, 0, Math.PI * 2);
  ctx.fill();
};

const drawScenery = () => {
  trees.forEach((tree) => {
    ctx.fillStyle = "#2b4f2f";
    ctx.beginPath();
    ctx.arc(tree.x, tree.y - tree.size * 0.35, tree.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(tree.x - 5, tree.y, 10, tree.size);
  });

  bushes.forEach((bush) => {
    ctx.fillStyle = "#2f5f32";
    ctx.beginPath();
    ctx.arc(bush.x, bush.y, bush.size, 0, Math.PI * 2);
    ctx.fill();
  });
};

const drawPlayer = () => {
  ctx.fillStyle = "#f2d27c";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1b1b1b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius + 4, 0, Math.PI * 2);
  ctx.stroke();
};

const render = () => {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  drawBackground();
  drawScenery();
  drawPlayer();

  ctx.restore();
};

const loop = (timestamp) => {
  const delta = timestamp - lastTime;
  lastTime = timestamp;

  update(delta);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, canvas.width / pixelRatio, canvas.height / pixelRatio);
  render();

  requestAnimationFrame(loop);
};

requestAnimationFrame(loop);
