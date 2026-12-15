// main.js - game state, scoring, markers, particles and the render loop.
// Twin Harbor: three scenes, two near-identical pictures each, one clock.

import { LEVELS, PANEL_W, PANEL_H, remainingCount } from './scenes.js';
import { drawScenePanel } from './draw.js';
import { SoundBank } from './audio.js';
import { attachInput } from './input.js';
import {
  PANEL_X, PANEL_Y, buttonAt, drawBackdrop, drawHud, drawPanelTag,
  drawBottomBar, drawFoundMarker, drawMissMark, drawHintRing,
  drawCrosshair, drawOverlay, formatClock,
} from './ui.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
const SPARK_COLORS = ['#3ddc97', '#ffd166', '#ffffff', '#7fe3c3'];

const state = {
  mode: 'playing',
  levelIndex: 0,
  level: LEVELS[0],
  found: new Map(),
  score: 0,
  baseScore: 0,
  timeLeft: LEVELS[0].seconds,
  elapsed: 0,
  combo: 0,
  misses: 0,
  hintsUsed: 0,
  hintId: null,
  hintUntil: 0,
  hintCooldown: 0,
  miss: null,
  particles: [],
  message: '',
  hoverButton: null,
  crosshair: { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  overlayLines: [],
  overlayAction: '',
  overlayButton: null,
  frozen: false,
  lastTickSecond: -1,
};

function remaining() {
  return remainingCount(state.level, new Set(state.found.keys()));
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Map();
  state.timeLeft = state.level.seconds;
  state.combo = 0;
  state.misses = 0;
  state.hintId = null;
  state.hintCooldown = 0;
  state.miss = null;
  state.particles = [];
  state.mode = 'playing';
  state.message = `${state.level.subtitle} - find ${state.level.differences.length} differences.`;
  if (!keepScore) state.score = 0;
  state.baseScore = state.score;
  state.crosshair = { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
}

function burst(stageX, stageY) {
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    state.particles.push({
      x: stageX, y: stageY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0, max: 0.65 + Math.random() * 0.45,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
      size: 2.4 + Math.random() * 3,
    });
  }
}

function panelPoint(side, diff) {
  return { x: PANEL_X[side] + diff.x, y: PANEL_Y + diff.y };
}

function finishScene() {
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  sound.fanfare();
  const last = state.levelIndex >= LEVELS.length - 1;
  state.mode = last ? 'win' : 'cleared';
  state.overlayLines = last
    ? [
      `All ${LEVELS.reduce((n, l) => n + l.differences.length, 0)} differences across three scenes, found.`,
      `Final scene time bonus: +${bonus}  (${formatClock(state.timeLeft)} to spare)`,
      `Wrong clicks this scene: ${state.misses}   ·   Hints used: ${state.hintsUsed}`,
      `Final score: ${state.score}`,
    ]
    : [
      `${state.level.title} cleared with ${formatClock(state.timeLeft)} to spare.`,
      `Time bonus: +${bonus}   ·   Wrong clicks: ${state.misses}`,
      `Score so far: ${state.score}`,
      `Next: ${LEVELS[state.levelIndex + 1].title}`,
    ];
  state.overlayAction = last ? 'Play again' : 'Next scene';
  state.message = 'Every difference found.';
}

function guess(side, px, py) {
  if (state.mode !== 'playing') return;
  sound.wake();
  const hit = state.level.differences.find((d) => {
    const dist = Math.hypot(px - d.x, py - d.y);
    return dist <= Math.max(d.r, 30);
  });
  if (hit && state.found.has(hit.id)) {
    state.message = 'Already marked - keep hunting.';
    return;
  }
  if (hit) {
    state.found.set(hit.id, state.elapsed);
    state.combo += 1;
    const points = 200 + (state.combo - 1) * 25;
    state.score += points;
    if (state.hintId === hit.id) state.hintId = null;
    for (const s of [0, 1]) {
      const p = panelPoint(s, hit);
      burst(p.x, p.y);
    }
    sound.found(state.combo);
    const left = remaining();
    state.message = left > 0
      ? `Found: ${hit.label}. +${points} pts - ${left} to go.`
      : `Found: ${hit.label}. +${points} pts.`;
    if (left === 0) finishScene();
    return;
  }
  state.combo = 0;
  state.misses += 1;
  state.score = Math.max(0, state.score - 40);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.miss = { x: PANEL_X[side] + px, y: PANEL_Y + py, at: state.elapsed };
  sound.miss();
  state.message = 'Not a difference. -5 seconds, -40 pts.';
  if (state.timeLeft <= 0) timeUp();
}

function timeUp() {
  state.mode = 'timeup';
  sound.timeUp();
  state.overlayLines = [
    `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${state.level.title}.`,
    `Score: ${state.score}`,
    'The twin keeps its secrets - this time.',
  ];
  state.overlayAction = 'Try the scene again';
}

function useHint() {
  if (state.mode !== 'playing' || state.hintCooldown > 0) return;
  const left = state.level.differences.filter((d) => !state.found.has(d.id));
  if (left.length === 0) return;
  sound.wake();
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintId = pick.id;
  state.hintUntil = state.elapsed + 2.6;
  state.hintCooldown = 9;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 120);
  sound.hint();
  state.message = 'Hint: follow the golden ring. -120 pts.';
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    state.overlayLines = [
      `${remaining()} differences still hiding in ${state.level.title}.`,
      `Clock stopped at ${formatClock(state.timeLeft)}.`,
    ];
    state.overlayAction = 'Keep hunting';
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
  }
}

function overlayAdvance() {
  sound.wake();
  if (state.mode === 'paused') state.mode = 'playing';
  else if (state.mode === 'cleared') startLevel(state.levelIndex + 1, true);
  else if (state.mode === 'win') startLevel(0, false);
  else if (state.mode === 'timeup') {
    state.score = state.baseScore;
    startLevel(state.levelIndex, true);
  }
}

function restartScene() {
  state.score = state.baseScore;
  startLevel(state.levelIndex, true);
  state.message = 'Scene restarted. Fresh eyes, same twin.';
}

function press(point) {
  sound.wake();
  if (state.mode !== 'playing') {
    const b = state.overlayButton;
    if (b && point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
      overlayAdvance();
    }
    return;
  }
  const button = buttonAt(point.x, point.y);
  if (button) {
    if (button.id === 'hint') useHint();
    else if (button.id === 'pause') togglePause();
    else if (button.id === 'restart') restartScene();
    return;
  }
  for (const side of [0, 1]) {
    const px = point.x - PANEL_X[side];
    const py = point.y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      state.crosshair = { side, x: px, y: py, visible: false };
      guess(side, px, py);
      return;
    }
  }
}

attachInput(canvas, {
  onMove(point) {
    const b = buttonAt(point.x, point.y);
    state.hoverButton = b ? b.id : null;
    canvas.style.cursor = b || state.mode !== 'playing' ? 'pointer' : 'crosshair';
  },
  onPress: press,
  onNudge(dx, dy) {
    if (state.mode !== 'playing') return;
    const c = state.crosshair;
    c.visible = true;
    c.x = Math.max(8, Math.min(PANEL_W - 8, c.x + dx));
    c.y = Math.max(8, Math.min(PANEL_H - 8, c.y + dy));
  },
  onSwitchSide() {
    if (state.mode !== 'playing') return;
    state.crosshair.side = state.crosshair.side === 0 ? 1 : 0;
    state.crosshair.visible = true;
  },
  onMark() {
    if (state.mode !== 'playing') {
      overlayAdvance();
      return;
    }
    const c = state.crosshair;
    c.visible = true;
    guess(c.side, c.x, c.y);
  },
  onHint: useHint,
  onPause: togglePause,
  onRestart() {
    if (state.mode === 'playing' || state.mode === 'paused') restartScene();
  },
});

// ------------------------------------------------------- screenshot staging
// ?shot=cover|play|level2|win renders a fixed mid-hunt state of the real
// game: markers on found differences, several still hidden, counter live.
function stageShot(name) {
  state.frozen = true;
  state.elapsed = 42;
  const mark = (count) => {
    state.level.differences.slice(0, count)
      .forEach((d) => state.found.set(d.id, state.elapsed - 2));
  };
  if (name === 'cover') {
    startLevel(0, false);
    mark(4);
    state.score = 1450;
    state.timeLeft = 134;
    state.message = 'Found: the big sail changed color. +275 pts - 4 to go.';
    const d = state.level.differences[3];
    for (const s of [0, 1]) {
      const p = panelPoint(s, d);
      burst(p.x, p.y);
    }
    state.particles.forEach((p) => { p.life = p.max * 0.35; });
  } else if (name === 'play') {
    startLevel(0, false);
    mark(2);
    state.score = 720;
    state.timeLeft = 96;
    state.hintId = state.level.differences[5].id;
    state.hintUntil = state.elapsed + 99;
    state.hintCooldown = 6;
    state.miss = { x: PANEL_X[1] + 470, y: PANEL_Y + 420, at: state.elapsed - 0.25 };
    state.crosshair = { side: 1, x: 470, y: 420, visible: true };
    state.message = 'Hint: follow the golden ring. -120 pts.';
  } else if (name === 'level2') {
    startLevel(1, false);
    mark(5);
    state.score = 2680;
    state.timeLeft = 88;
    state.message = 'Found: a jam jar changed flavor. +300 pts - 4 to go.';
  } else if (name === 'win') {
    startLevel(2, false);
    mark(state.level.differences.length);
    state.score = 5940;
    state.timeLeft = 47;
    state.hintsUsed = 2;
    state.misses = 3;
    state.mode = 'win';
    state.overlayLines = [
      'All 27 differences across three scenes, found.',
      'Final scene time bonus: +235  (0:47 to spare)',
      'Wrong clicks this scene: 3   ·   Hints used: 2',
      'Final score: 5940',
    ];
    state.overlayAction = 'Play again';
    state.message = 'Every difference found.';
  }
  state.frozen = true;
  state.elapsed = 42;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else startLevel(0, false);

// ------------------------------------------------------------------- loop
let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!state.frozen) {
    state.elapsed += dt;
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      state.hintCooldown = Math.max(0, state.hintCooldown - dt);
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
        state.lastTickSecond = whole;
        sound.tick();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
    }
    for (const p of state.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    state.particles = state.particles.filter((p) => p.life < p.max);
  }
  render();
  requestAnimationFrame(frame);
}

function render() {
  const time = state.elapsed;
  drawBackdrop(ctx, state.level);
  for (const side of [0, 1]) {
    drawScenePanel(ctx, state.level, side, PANEL_X[side], PANEL_Y, time);
  }
  drawPanelTag(ctx, PANEL_X[0], 'ORIGINAL', state.level.accent);
  drawPanelTag(ctx, PANEL_X[1], 'TWIN', state.level.accent);
  // hint ring under the markers, on both pictures
  if (state.hintId && time <= state.hintUntil) {
    const d = state.level.differences.find((item) => item.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      for (const side of [0, 1]) {
        const p = panelPoint(side, d);
        drawHintRing(ctx, p.x, p.y, d.r, time);
      }
    }
  }
  for (const d of state.level.differences) {
    if (!state.found.has(d.id)) continue;
    const age = time - state.found.get(d.id);
    for (const side of [0, 1]) {
      const p = panelPoint(side, d);
      drawFoundMarker(ctx, p.x, p.y, d.r, age, time);
    }
  }
  if (state.miss) {
    const age = time - state.miss.at;
    if (age < 0.9) drawMissMark(ctx, state.miss.x, state.miss.y, age);
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (state.crosshair.visible && state.mode === 'playing') {
    const c = state.crosshair;
    drawCrosshair(ctx, PANEL_X[c.side] + c.x, PANEL_Y + c.y, state.level.accent);
  }
  drawHud(ctx, {
    level: state.level,
    remaining: remaining(),
    total: state.level.differences.length,
    score: state.score,
    timeLeft: state.timeLeft,
  });
  drawBottomBar(ctx, {
    level: state.level,
    message: state.message,
    hintCooldown: state.hintCooldown,
    remaining: remaining(),
    hoverButton: state.hoverButton,
    paused: state.mode === 'paused',
  });
  if (state.mode !== 'playing') drawOverlay(ctx, state);
}

requestAnimationFrame(frame);
