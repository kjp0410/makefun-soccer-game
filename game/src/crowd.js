// Pocket Pitch Cup - crowd: the stadium stands and the fans who fill them.
import { PITCH } from './config.js';

const CROWD_COLORS = ['#f4d35e', '#ee964b', '#faf0ca', '#f95738', '#7fb069', '#e6e6e6', '#8ecae6', '#ffb703'];

function seeded(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function drawStands(ctx, time, excitement) {
  ctx.fillStyle = '#26324a';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#1b2539';
  ctx.fillRect(28, 28, ctx.canvas.width - 56, ctx.canvas.height - 56);
  let n = 0;
  for (let y = 38; y < PITCH.top - 18; y += 13) for (let x = 44; x < ctx.canvas.width - 40; x += 13) drawCrowdDot(ctx, x, y, n++, time, excitement);
  for (let y = PITCH.bottom + 12; y < ctx.canvas.height - 34; y += 13) for (let x = 44; x < ctx.canvas.width - 40; x += 13) drawCrowdDot(ctx, x, y, n++, time, excitement);
  for (let y = PITCH.top; y < PITCH.bottom; y += 13) {
    for (let x = 44; x < PITCH.left - 22; x += 13) drawCrowdDot(ctx, x, y, n++, time, excitement);
    for (let x = PITCH.right + 14; x < ctx.canvas.width - 40; x += 13) drawCrowdDot(ctx, x, y, n++, time, excitement);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POCKET PITCH CUP  •  GRAND FINAL', ctx.canvas.width / 2, 24);
}

function drawCrowdDot(ctx, x, y, i, time, excitement) {
  // On a goal the crowd erupts: fans leap higher and read much bigger.
  const excited = excitement > 0;
  const bounce = excited ? Math.abs(Math.sin(time * 9 + i * 0.7)) * 9 : Math.sin(time * 2 + i) * 0.7;
  const radius = excited ? 5 : 3.4;
  ctx.fillStyle = CROWD_COLORS[Math.floor(seeded(i) * CROWD_COLORS.length)];
  ctx.beginPath();
  ctx.arc(x + seeded(i + 9) * 5, y - bounce, radius, 0, Math.PI * 2);
  ctx.fill();
}
