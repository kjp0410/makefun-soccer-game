// Pocket Pitch Cup - draws the stadium: animated crowd stands, striped grass, marked pitch and goals.
import { PITCH, GOAL } from './config.js';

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
  const bounce = excitement > 0 ? Math.abs(Math.sin(time * 9 + i * 0.7)) * 5 : Math.sin(time * 2 + i) * 0.7;
  ctx.fillStyle = CROWD_COLORS[Math.floor(seeded(i) * CROWD_COLORS.length)];
  ctx.beginPath();
  ctx.arc(x + seeded(i + 9) * 5, y - bounce, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPitch(ctx) {
  // mowing stripes
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#3f9e4d' : '#359544';
    const x = PITCH.left + (PITCH.width / 12) * i;
    ctx.fillRect(x, PITCH.top, PITCH.width / 12 + 1, PITCH.height);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);
  line(ctx, PITCH.midX, PITCH.top, PITCH.midX, PITCH.bottom);
  ctx.beginPath(); ctx.arc(PITCH.midX, PITCH.midY, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(PITCH.midX, PITCH.midY, 4, 0, Math.PI * 2); ctx.fill();
  for (const side of [-1, 1]) {
    const gx = side < 0 ? PITCH.left : PITCH.right;
    const inward = -side;
    // penalty box and six-yard box
    ctx.strokeRect(Math.min(gx, gx + inward * 132), PITCH.midY - 118, 132, 236);
    ctx.strokeRect(Math.min(gx, gx + inward * 52), PITCH.midY - 58, 52, 116);
    ctx.beginPath(); ctx.arc(gx + inward * 92, PITCH.midY, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + inward * 132, PITCH.midY, 52, side < 0 ? -0.92 : Math.PI - 0.92, side < 0 ? 0.92 : Math.PI + 0.92); ctx.stroke();
    for (const cornerY of [PITCH.top, PITCH.bottom]) {
      const topCorner = cornerY === PITCH.top;
      const start = side < 0 ? (topCorner ? 0 : -Math.PI / 2) : (topCorner ? Math.PI / 2 : Math.PI);
      ctx.beginPath();
      ctx.arc(gx, cornerY, 14, start, start + Math.PI / 2);
      ctx.stroke();
    }
    drawGoal(ctx, gx, side);
  }
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawGoal(ctx, gx, side) {
  const x0 = side < 0 ? gx - GOAL.depth : gx;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x0, PITCH.midY - GOAL.mouth / 2, GOAL.depth, GOAL.mouth);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(x0, PITCH.midY - GOAL.mouth / 2, GOAL.depth, GOAL.mouth);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) line(ctx, x0, PITCH.midY - GOAL.mouth / 2 + (GOAL.mouth / 4) * i, x0 + GOAL.depth, PITCH.midY - GOAL.mouth / 2 + (GOAL.mouth / 4) * i);
}
