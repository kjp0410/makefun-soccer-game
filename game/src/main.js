// Pocket Pitch Cup - boot and game loop: wires input, match, sound and the HUD together.
import { Match } from './match.js';
import { Input } from './input.js';
import { SoundBank } from './sound.js';
import { render } from './render.js';
import { TEAMS } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene') || '';
const durationParam = Number(params.get('duration'));
const sound = new SoundBank();
const match = new Match(sound, {
  scene,
  demo: params.get('demo') === '1',
  frozen: Boolean(scene),
  duration: durationParam > 0 ? durationParam : undefined,
});
const input = new Input();

const scoreEl = document.getElementById('score');
const clockEl = document.getElementById('clock');
const staminaEl = document.getElementById('stamina-fill');
const stateEl = document.getElementById('state-label');
const statsEl = document.getElementById('stats');

if (params.get('autostart') === '1' && !scene) match.start();

window.addEventListener('pointerdown', () => sound.unlock(), { once: false });
window.addEventListener('keydown', () => sound.unlock(), { once: false });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  if (input.consumePress('Enter')) {
    if (match.state === 'title' || match.state === 'fulltime') match.start();
  }
  if (input.consumePress('KeyP')) {
    if (match.state === 'playing') match.state = 'paused';
    else if (match.state === 'paused') match.state = 'playing';
  }

  match.update(dt, input);
  render(ctx, match, now / 1000);

  scoreEl.textContent = `${TEAMS[0].short} ${match.score[0]} - ${match.score[1]} ${TEAMS[1].short}`;
  clockEl.textContent = match.clockText();
  statsEl.textContent = `SHOTS ${match.shots[0]} - ${match.shots[1]} · PASSES ${match.passes[0]} - ${match.passes[1]}`;
  staminaEl.style.width = `${Math.round(match.stamina() * 100)}%`;
  staminaEl.style.background = match.stamina() < 0.25 ? '#ff5252' : '#7bf29b';
  stateEl.textContent =
    match.state === 'title' ? 'READY' :
    match.state === 'goal' ? 'GOAL!' :
    match.state === 'fulltime' ? 'FULL TIME' :
    match.state === 'paused' ? 'PAUSED' : 'LIVE';
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for screenshot staging and for players who open the console.
window.pocketPitch = { match, start: () => match.start() };
