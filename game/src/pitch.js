// Pocket Pitch Cup - draws the marked pitch: striped grass, boxes, arcs and goals.
import { PITCH, GOAL } from './config.js';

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
