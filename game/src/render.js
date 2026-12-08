// Pocket Pitch Cup - renderer: pitch, players, ball, confetti, banners and big screens.
import { PITCH, TEAMS } from './config.js';
import { drawStands } from './crowd.js';
import { drawPitch } from './pitch.js';

export function render(ctx, match, time) {
  const celebrating = match.state === 'goal';
  drawStands(ctx, time, celebrating ? 1 : 0);
  drawPitch(ctx);
  if (match.goalFlash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${match.goalFlash * 0.55})`;
    ctx.fillRect(PITCH.left, PITCH.top, PITCH.width, PITCH.height);
  }
  // draw in y order so lower players overlap correctly
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  let ballDrawn = false;
  for (const p of sorted) {
    if (!ballDrawn && match.ball.y < p.y) { match.ball.draw(ctx); ballDrawn = true; }
    p.draw(ctx, p === match.active && match.state === 'playing', time);
  }
  if (!ballDrawn) match.ball.draw(ctx);
  drawChargeBar(ctx, match);
  drawConfetti(ctx, match);
  if (celebrating) drawGoalBanner(ctx, match, time);
  if (match.state === 'title') drawTitleScreen(ctx, time);
  if (match.state === 'paused') drawCentredPanel(ctx, 'PAUSED', 'Press P to resume');
  if (match.state === 'fulltime') drawFullTime(ctx, match);
}

function drawChargeBar(ctx, match) {
  if (!match.charging || !match.active) return;
  const p = match.active;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(p.x - 22, p.y - 38, 44, 7);
  ctx.fillStyle = match.charge > 0.8 ? '#ff5252' : '#ffd94d';
  ctx.fillRect(p.x - 21, p.y - 37, 42 * match.charge, 5);
}

function drawConfetti(ctx, match) {
  for (const c of match.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-4.5, -3, 9, 6);
    ctx.restore();
  }
}

function drawGoalBanner(ctx, match, time) {
  const scorer = TEAMS[match.lastScorer ?? 0];
  const scale = 1 + Math.sin(time * 8) * 0.04;
  ctx.save();
  ctx.translate(PITCH.midX, 150);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(10,16,28,0.82)';
  roundRect(ctx, -230, -52, 460, 104, 16); ctx.fill();
  ctx.strokeStyle = scorer.shirt; ctx.lineWidth = 4; roundRect(ctx, -230, -52, 460, 104, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOAL!', 0, 6);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`${scorer.name} SCORE  •  ${match.score[0]} - ${match.score[1]}`, 0, 36);
  ctx.restore();
}

function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(8,14,24,0.78)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 62px system-ui, sans-serif';
  ctx.fillText('POCKET PITCH CUP', ctx.canvas.width / 2, 250 + Math.sin(time * 2) * 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('CRIMSON COMETS  vs  AZURE WAVES', ctx.canvas.width / 2, 302);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Move: WASD / Arrows   •   Sprint: Shift   •   Pass: J   •   Shoot: hold K   •   Pause: P', ctx.canvas.width / 2, 356);
  ctx.fillText('First whistle starts a 3-minute cup final. Shape a move, lead your passes, charge your shots!', ctx.canvas.width / 2, 388);
  ctx.fillStyle = '#7bf29b';
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO KICK OFF', ctx.canvas.width / 2, 452);
}

function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(8,14,24,0.8)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('FULL TIME', ctx.canvas.width / 2, 238);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(`${match.score[0]}  -  ${match.score[1]}`, ctx.canvas.width / 2, 322);
  ctx.font = 'bold 24px system-ui, sans-serif';
  const winner = match.score[0] === match.score[1] ? 'HONOURS SHARED - A CUP FINAL DRAW' : `${TEAMS[match.score[0] > match.score[1] ? 0 : 1].name} WIN THE CUP!`;
  ctx.fillText(winner, ctx.canvas.width / 2, 368);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('CRIMSON COMETS  vs  AZURE WAVES', ctx.canvas.width / 2, 402);
  ctx.fillStyle = '#7bf29b';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER - PLAY AGAIN', ctx.canvas.width / 2, 466);
}

function drawCentredPanel(ctx, title, sub) {
  ctx.fillStyle = 'rgba(8,14,24,0.66)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText(title, ctx.canvas.width / 2, 330);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(sub, ctx.canvas.width / 2, 368);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
