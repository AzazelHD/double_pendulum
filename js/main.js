import { DoublePendulum } from "./Pendulum.js";

// Settings to tweak first:
// - NUM_PENDULUMS controls how many pendulums are simulated.
// - TRAIL_LENGTH controls how long each bob trail stays visible.
// - THETA_OFFSET controls how quickly trajectories diverge.
// - TIME_SCALE speeds up or slows down simulation time.
const NUM_PENDULUMS = 6;
const TRAIL_LENGTH = 100;
const BASE_THETA1 = Math.PI / 2;
const BASE_THETA2 = BASE_THETA1;
const THETA_OFFSET = 0.0000001;
const ARM_1_LENGTH_RATIO = 0.2;
const ARM_2_LENGTH_RATIO = 0.2;
const MASS_1 = 10;
const MASS_2 = 10;
const GRAVITY = 9.81;
const TIME_SCALE = 18.0;
const DAMPING = 0.0001;
const VIEWPORT_PADDING = 24;

const STAR_DENSITY = 0.00016;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let originX = 0;
let originY = 0;
let arm1Length = 170;
let arm2Length = 170;
let starCount = 180;
let rodWidth = 2;
let bob1Radius = 6;
let bob2Radius = 8;
let trailWidth = 1.5;

const stars = [];
const pendulums = [];

function resizeCanvas() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const minSide = Math.min(width, height);
  rodWidth = Math.max(1.2, Math.min(2.4, minSide * 0.003));
  trailWidth = Math.max(1, Math.min(2, minSide * 0.0024));
  bob1Radius = Math.max(4, Math.min(8, minSide * 0.01));
  bob2Radius = Math.max(5, Math.min(11, minSide * 0.013));

  const effectivePadding = Math.max(VIEWPORT_PADDING, bob2Radius + 2);
  const maxArmByViewport =
    (height - 2 * effectivePadding) / (2 * (ARM_1_LENGTH_RATIO + ARM_2_LENGTH_RATIO));
  const scaleBase = Math.max(0, Math.min(minSide, maxArmByViewport));

  arm1Length = scaleBase * ARM_1_LENGTH_RATIO;
  arm2Length = scaleBase * ARM_2_LENGTH_RATIO;

  const totalReach = arm1Length + arm2Length;
  originX = width * 0.5;
  originY = Math.min(
    height - effectivePadding - totalReach,
    Math.max(effectivePadding + totalReach, height * 0.5),
  );

  starCount = Math.max(80, Math.round(width * height * STAR_DENSITY));

  for (const pendulum of pendulums) {
    pendulum.setOrigin(originX, originY);
    pendulum.setLengths(arm1Length, arm2Length);
  }
}

function createStars() {
  stars.length = 0;

  for (let i = 0; i < starCount; i += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.4 + Math.random() * 1.6,
      twinkleSpeed: 0.35 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

function drawBackground(timeSeconds) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#101828");
  gradient.addColorStop(0.55, "#0b1320");
  gradient.addColorStop(1, "#05070b");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    const pulse = 0.65 + 0.35 * Math.sin(timeSeconds * star.twinkleSpeed + star.phase);
    ctx.fillStyle = `rgba(226, 232, 240, ${pulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function buildPendulums() {
  pendulums.length = 0;

  for (let i = 0; i < NUM_PENDULUMS; i += 1) {
    const hue = (i * 360) / NUM_PENDULUMS;
    const color = `hsl(${hue.toFixed(2)} 88% 62%)`;

    pendulums.push(
      new DoublePendulum({
        originX,
        originY,
        theta1: BASE_THETA1 + i * THETA_OFFSET,
        theta2: BASE_THETA2,
        l1: arm1Length,
        l2: arm2Length,
        m1: MASS_1,
        m2: MASS_2,
        gravity: GRAVITY,
        color,
        trailLength: TRAIL_LENGTH,
        damping: DAMPING,
        rodWidth,
        bob1Radius,
        bob2Radius,
        trailWidth,
      }),
    );
  }
}

let lastTimeMs = performance.now();

function frame(nowMs) {
  const dt = Math.min((nowMs - lastTimeMs) / 1000, 1 / 30);
  lastTimeMs = nowMs;

  drawBackground(nowMs / 1000);

  for (const pendulum of pendulums) {
    pendulum.update(dt * TIME_SCALE);
    pendulum.draw(ctx);
  }

  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => {
  resizeCanvas();
  createStars();
  buildPendulums();
});

resizeCanvas();
createStars();
buildPendulums();
requestAnimationFrame(frame);
