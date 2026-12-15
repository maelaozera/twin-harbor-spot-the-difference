// ui.js - HUD, the remaining-differences counter, buttons and overlays.
// All layout numbers for the 1280x720 stage live here so main.js and the
// screenshot staging agree on where everything sits.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const PANEL_Y = 118;
export const PANEL_X = [24, 660];

export const BUTTONS = [
  { id: 'hint', label: 'Hint  (H)', x: 848, y: 660, w: 122, h: 44 },
  { id: 'pause', label: 'Pause  (P)', x: 982, y: 660, w: 130, h: 44 },
  { id: 'restart', label: 'Restart  (R)', x: 1124, y: 660, w: 132, h: 44 },
];

export function buttonAt(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawBackdrop(ctx, level) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.55, '#241a4a');
  g.addColorStop(1, '#120e2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = level.accent;
  ctx.globalAlpha = 0.07;
  ctx.beginPath();
  ctx.arc(1180, 40, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(60, 700, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, state) {
  const { level, remaining, total, score, timeLeft } = state;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Twin Harbor', 28, 44);
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillStyle = '#c9bfe8';
  ctx.fillText('SPOT THE DIFFERENCE', 29, 68);
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillStyle = level.accent;
  ctx.fillText(level.title, 28, 94);
  // the big remaining counter, dead center so it reads at a glance
  const urgent = remaining <= 3 && remaining > 0;
  pill(ctx, 428, 14, 424, 76, urgent ? '#5e1f3a' : '#2e2560', level.accent);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Verdana, sans-serif';
  const word = remaining === 1 ? 'difference left' : 'differences left';
  ctx.fillText(`${remaining} ${word}`, 640, 66);
  // found pips under the counter
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(640 - (total - 1) * 13 + i * 26, 104, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < total - remaining ? '#3ddc97' : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }
  // score and clock, top right
  ctx.textAlign = 'right';
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillStyle = timeLeft <= 30 ? '#ff6b81' : '#fdf6e3';
  ctx.fillText(formatClock(timeLeft), 1252, 46);
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillStyle = '#c9bfe8';
  ctx.fillText('TIME LEFT', 1252, 68);
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`Score ${score}`, 1252, 96);
  // timer pressure bar across the stage
  const frac = Math.max(0, Math.min(1, timeLeft / level.seconds));
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(24, 110, STAGE_W - 48, 5);
  ctx.fillStyle = timeLeft <= 30 ? '#ff6b81' : level.accent;
  ctx.fillRect(24, 110, (STAGE_W - 48) * frac, 5);
}

export function drawPanelTag(ctx, x, label, accent) {
  pill(ctx, x + 14, PANEL_Y + 12, label === 'ORIGINAL' ? 118 : 78, 30,
    'rgba(18,14,42,0.78)', accent);
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x + 14 + (label === 'ORIGINAL' ? 59 : 39), PANEL_Y + 32);
}

export function drawBottomBar(ctx, state) {
  ctx.textAlign = 'left';
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillStyle = '#e6defc';
  const hintNote = state.hintCooldown > 0
    ? `Hint recharging ${Math.ceil(state.hintCooldown)}s`
    : 'Hint costs 120 pts';
  ctx.fillText(state.message || 'Click a difference in either picture.', 28, 678);
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillStyle = '#a99ad6';
  ctx.fillText(`Wrong click: -5s, -40 pts   ·   ${hintNote}   ·   Arrows/WASD + Enter, Q/E switch side`, 28, 702);
  for (const b of BUTTONS) {
    const disabled = b.id === 'hint' && (state.hintCooldown > 0 || state.remaining === 0);
    const hover = state.hoverButton === b.id && !disabled;
    pill(ctx, b.x, b.y, b.w, b.h,
      disabled ? 'rgba(255,255,255,0.10)' : hover ? '#4a3a8c' : '#342a6e',
      disabled ? 'rgba(255,255,255,0.18)' : state.level.accent);
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.fillStyle = disabled ? 'rgba(255,255,255,0.4)' : '#ffffff';
    const label = b.id === 'pause' && state.paused ? 'Resume (P)' : b.label;
    ctx.fillText(label, b.x + b.w / 2, b.y + 29);
  }
}

export function drawFoundMarker(ctx, x, y, r, age, time) {
  const pop = Math.min(1, age * 3.2);
  const ease = 1 - Math.pow(1 - pop, 3);
  const ring = (r * 0.92 + 6) * (0.55 + 0.45 * ease) + Math.sin(time * 3.2) * 2.2;
  ctx.beginPath();
  ctx.arc(x, y, ring, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,40,30,0.55)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, ring, 0, Math.PI * 2);
  ctx.strokeStyle = '#3ddc97';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, ring - 8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // check badge at the ring's shoulder
  const bx = x + ring * 0.72;
  const by = y - ring * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#3ddc97';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5.5);
  ctx.strokeStyle = '#0d2b1e';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawMissMark(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 0.9);
  const s = 15 + age * 8;
  ctx.strokeStyle = `rgba(255,70,90,${alpha})`;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
}

export function drawHintRing(ctx, x, y, r, time) {
  const ring = r + 16 + Math.sin(time * 5) * 6;
  ctx.beginPath();
  ctx.arc(x, y, ring, 0, Math.PI * 2);
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -time * 36;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawCrosshair(ctx, x, y, accent) {
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 9, y);
  ctx.moveTo(x + 9, y);
  ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x, y - 9);
  ctx.moveTo(x, y + 9);
  ctx.lineTo(x, y + 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

export function drawOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,28,0.50)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const w = 560;
  const h = state.mode === 'win' ? 400 : 320;
  const x = (STAGE_W - w) / 2;
  const y = (STAGE_H - h) / 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.fillStyle = '#241a4a';
  ctx.fill();
  ctx.strokeStyle = state.level.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 42px Georgia, serif';
  const titles = {
    paused: 'Paused',
    cleared: 'Scene complete!',
    win: 'You found them all!',
    timeup: 'Time up!',
  };
  ctx.fillText(titles[state.mode] || '', 640, y + 74);
  ctx.font = '19px Verdana, sans-serif';
  ctx.fillStyle = '#c9bfe8';
  const lines = state.overlayLines || [];
  lines.forEach((text, i) => ctx.fillText(text, 640, y + 122 + i * 34));
  // action button
  const bw = 280;
  const bx = 640 - bw / 2;
  const by = y + h - 84;
  pill(ctx, bx, by, bw, 56, state.level.accent, '#ffffff');
  ctx.font = 'bold 21px Verdana, sans-serif';
  ctx.fillStyle = '#241a2e';
  ctx.fillText(state.overlayAction || 'Continue', 640, by + 37);
  state.overlayButton = { x: bx, y: by, w: bw, h: 56 };
}
