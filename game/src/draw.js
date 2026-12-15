// draw.js - procedural painting of the three scenes.
// drawScenePanel paints one panel; side 0 is the original picture and
// side 1 is its twin, where each planted difference quietly changes.
// Everything is canvas shapes: no images, no fonts, no network.

import { PANEL_W, PANEL_H } from './scenes.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function skyGradient(ctx, stops, height) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, height);
}

function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 44 * scale, 15 * scale, fill);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 11 * scale, fill);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 12 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 10 * scale, 28 * scale, 13 * scale, fill);
}

function gull(ctx, x, y, scale, stroke) {
  ctx.beginPath();
  ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function glowDot(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- harbor
function drawHarbor(ctx, twin, time) {
  skyGradient(ctx, [[0, '#2c2a5e'], [0.42, '#7a3d6e'], [0.72, '#e0654f'], [1, '#ffb454']], 336);
  // the low sun (difference: turns rose and shrinks a touch on the twin)
  glowDot(ctx, 462, 92, twin ? 62 : 84, 'rgba(255,170,80,0.55)');
  circle(ctx, 462, 92, twin ? 27 : 34, twin ? '#ff7d9c' : '#ffd166');
  circle(ctx, 462, 92, twin ? 19 : 25, twin ? '#ffa4b8' : '#ffe3a3');
  cloud(ctx, 110, 58, 0.9, 'rgba(70,52,110,0.75)');
  cloud(ctx, 300, 40, 0.7, 'rgba(96,60,116,0.7)');
  cloud(ctx, 520, 180, 0.65, 'rgba(255,150,110,0.5)');
  cloud(ctx, 180, 128, 0.55, 'rgba(255,170,120,0.45)');
  // gulls (difference: the big one at 176,74 is gone on the twin)
  if (!twin) gull(ctx, 176, 74, 1.25, '#2e2450');
  gull(ctx, 120, 104, 0.8, '#3a2c5c');
  gull(ctx, 238, 58, 0.7, '#3a2c5c');
  gull(ctx, 356, 96, 0.9, '#46346a');
  gull(ctx, 420, 150, 0.65, '#5a3d6e');
  gull(ctx, 84, 150, 0.6, '#5a3d6e');
  // distant headland
  poly(ctx, [[0, 336], [0, 272], [120, 238], [250, 282], [360, 336]], '#4a3062');
  poly(ctx, [[360, 336], [470, 268], [596, 300], [596, 336]], '#3d2854');
  // harbor houses on the left quay
  const houses = [
    [26, 214, 74, 122, '#8c4a56', '#5e2f42'],
    [104, 188, 66, 148, '#a85a4a', '#6e3540'],
    [172, 226, 58, 110, '#7a4a68', '#4e2c4a'],
  ];
  for (const [hx, hy, hw, hh, wall, roof] of houses) {
    rect(ctx, hx, hy, hw, hh, wall);
    poly(ctx, [[hx - 6, hy], [hx + hw / 2, hy - 30], [hx + hw + 6, hy]], roof);
  }
  const rand = seeded(41);
  for (const [hx, hy, hw, hh] of houses) {
    for (let wy = hy + 18; wy < hy + hh - 16; wy += 30) {
      for (let wx = hx + 10; wx < hx + hw - 14; wx += 24) {
        const lit = rand() > 0.35;
        rect(ctx, wx, wy, 13, 17, lit ? '#ffd98a' : '#3c2a4e');
        rect(ctx, wx, wy, 13, 3, 'rgba(0,0,0,0.25)');
      }
    }
  }
  // difference: one lit window at 96,252 goes dark on the twin
  rect(ctx, 89, 243, 15, 19, twin ? '#33244a' : '#ffe9a8');
  line(ctx, 96, 243, 96, 262, 'rgba(90,50,30,0.6)', 2);
  // lighthouse on the right rocks
  poly(ctx, [[478, 336], [510, 300], [560, 300], [596, 336]], '#2e2148');
  poly(ctx, [[512, 302], [520, 168], [544, 168], [552, 302]], '#f2e6d8');
  poly(ctx, [[516, 258], [519, 222], [545, 222], [548, 258]], '#d94f4f');
  poly(ctx, [[519, 196], [520, 168], [544, 168], [545, 196]], '#d94f4f');
  rect(ctx, 514, 150, 36, 20, '#33244a');
  // difference: the lamp at 526,138 is dark on the twin
  if (!twin) {
    glowDot(ctx, 526, 138, 58, 'rgba(255,220,130,0.8)');
    poly(ctx, [[526, 138], [408, 104], [408, 176]], 'rgba(255,224,150,0.20)');
  }
  circle(ctx, 526, 138, 11, twin ? '#5a5470' : '#fff3b0');
  poly(ctx, [[510, 150], [532, 122], [554, 150]], '#8c3548');
  circle(ctx, 532, 118, 5, '#8c3548');
  // flag pole on the middle pier (difference: flag flips on the twin)
  line(ctx, 398, 268, 398, 178, '#2e2148', 5);
  circle(ctx, 398, 174, 5, '#ffd166');
  if (twin) poly(ctx, [[398, 182], [362, 194], [398, 208]], '#2ec4b6');
  else poly(ctx, [[398, 182], [434, 194], [398, 208]], '#ef476f');
  // sea
  const sea = ctx.createLinearGradient(0, 336, 0, PANEL_H);
  sea.addColorStop(0, '#7a4a72');
  sea.addColorStop(0.35, '#4a3a72');
  sea.addColorStop(1, '#232050');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 336, PANEL_W, PANEL_H - 336);
  const waves = seeded(97);
  for (let i = 0; i < 90; i++) {
    const wx = waves() * PANEL_W;
    const wy = 344 + waves() * 166;
    const len = 12 + waves() * 30;
    const warm = wx > 400 && wx < 540;
    line(ctx, wx, wy, wx + len, wy, warm ? 'rgba(255,180,100,0.5)' : 'rgba(160,170,230,0.35)', 2);
  }
  // sun path on the water
  for (let i = 0; i < 16; i++) {
    const wy = 346 + i * 10;
    const spread = 14 + i * 4;
    line(ctx, 462 - spread, wy, 462 + spread, wy, 'rgba(255,190,110,0.35)', 3);
  }
  // big sailboat (difference: sail color at 292,322)
  line(ctx, 292, 238, 292, 392, '#2e2148', 5);
  poly(ctx, [[298, 248], [298, 356], [356, 356]], twin ? '#2ec4b6' : '#ef476f');
  poly(ctx, [[286, 262], [286, 356], [238, 356]], '#f7ead9');
  poly(ctx, [[298, 248], [330, 300], [298, 300]], 'rgba(255,255,255,0.35)');
  poly(ctx, [[232, 368], [362, 368], [338, 398], [256, 398]], '#6e3540');
  rect(ctx, 232, 360, 130, 10, '#8c4a3a');
  circle(ctx, 272, 380, 6, '#ffd98a');
  circle(ctx, 300, 380, 6, '#ffd98a');
  circle(ctx, 328, 380, 6, '#ffd98a');
  // small fishing boat left
  poly(ctx, [[52, 384], [158, 384], [140, 408], [70, 408]], '#33526e');
  rect(ctx, 52, 376, 106, 9, '#4a7292');
  line(ctx, 104, 376, 104, 322, '#2e2148', 4);
  poly(ctx, [[108, 330], [108, 372], [142, 372]], '#ffd166');
  glowDot(ctx, 66, 366, 26, 'rgba(255,200,110,0.7)');
  circle(ctx, 66, 366, 6, '#fff3b0');
  // rowboat right
  poly(ctx, [[438, 420], [548, 420], [528, 444], [458, 444]], '#7a4a68');
  rect(ctx, 438, 412, 110, 9, '#9a6484');
  line(ctx, 470, 412, 446, 384, '#c9a06a', 4);
  line(ctx, 516, 412, 540, 384, '#c9a06a', 4);
  circle(ctx, 493, 402, 9, '#f2c49b');
  poly(ctx, [[482, 412], [504, 412], [498, 392], [488, 392]], '#2ec4b6');
  // dock planks along the bottom
  rect(ctx, 0, 492, PANEL_W, 28, '#4a2f3a');
  for (let px = 8; px < PANEL_W; px += 44) line(ctx, px, 492, px, 520, 'rgba(0,0,0,0.35)', 3);
  rect(ctx, 0, 486, PANEL_W, 8, '#6e4a3a');
  // crates (difference: an extra crate at 128,438 on the twin)
  function crate(x, y, s, tone) {
    rect(ctx, x, y, s, s, tone);
    line(ctx, x, y, x + s, y + s, 'rgba(60,35,20,0.55)', 3);
    line(ctx, x + s, y, x, y + s, 'rgba(60,35,20,0.55)', 3);
    ctx.strokeStyle = 'rgba(60,35,20,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, s, s);
  }
  crate(56, 440, 46, '#a8743f');
  crate(64, 400, 38, '#c08a4c');
  if (twin) crate(108, 418, 42, '#b57f45');
  crate(150, 448, 40, '#96683a');
  // barrels and rope coil
  ellipse(ctx, 548, 472, 20, 24, '#7a4a3a');
  line(ctx, 530, 460, 566, 460, 'rgba(0,0,0,0.4)', 4);
  line(ctx, 530, 484, 566, 484, 'rgba(0,0,0,0.4)', 4);
  ctx.beginPath();
  ctx.arc(380, 478, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(380, 478, 9, 0, Math.PI * 2);
  ctx.stroke();
  // string of harbor lanterns
  ctx.beginPath();
  ctx.moveTo(20, 160);
  ctx.quadraticCurveTo(210, 216, 398, 190);
  ctx.strokeStyle = 'rgba(30,20,50,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbColors = ['#ffd166', '#ef476f', '#2ec4b6', '#f78c6b'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const bx = 20 + (398 - 20) * t;
    const by = 160 + (190 - 160) * t + Math.sin(t * Math.PI) * 26;
    glowDot(ctx, bx, by + 8, 15, 'rgba(255,200,110,0.5)');
    circle(ctx, bx, by + 8, 5, bulbColors[i % 4]);
  }
  // leaping fish (difference: gone on the twin) with splash rings
  ellipse(ctx, 216, 492, 34, 7, 'rgba(190,210,255,0.35)');
  ellipse(ctx, 216, 492, 20, 5, 'rgba(220,235,255,0.45)');
  if (!twin) {
    ctx.save();
    ctx.translate(216, 468);
    ctx.rotate(-0.5 + Math.sin(time * 2) * 0.04);
    ellipse(ctx, 0, 0, 26, 11, '#7fd1e8');
    poly(ctx, [[-24, 0], [-42, -13], [-42, 13]], '#4aa8c9');
    poly(ctx, [[-2, -9], [10, -20], [14, -8]], '#4aa8c9');
    circle(ctx, 15, -3, 3.4, '#17304a');
    ctx.restore();
    circle(ctx, 192, 488, 3, 'rgba(220,240,255,0.9)');
    circle(ctx, 238, 484, 2.6, 'rgba(220,240,255,0.9)');
    circle(ctx, 216, 496, 2.2, 'rgba(220,240,255,0.9)');
  }
}

// ---------------------------------------------------------------- bakery
function drawBakery(ctx, twin, time) {
  skyGradient(ctx, [[0, '#f7e3c3'], [0.7, '#f3d3a8'], [1, '#eec493']], 430);
  rect(ctx, 0, 430, PANEL_W, 90, '#b07a4e');
  for (let px = 0; px < PANEL_W; px += 52) line(ctx, px, 430, px - 18, 520, 'rgba(90,55,30,0.35)', 3);
  rect(ctx, 0, 424, PANEL_W, 8, '#8c5f3a');
  // wallpaper dots
  const dots = seeded(7);
  for (let i = 0; i < 130; i++) {
    circle(ctx, dots() * PANEL_W, dots() * 420, 2.4, 'rgba(200,140,90,0.30)');
  }
  // arched window with morning light, left
  roundRect(ctx, 30, 150, 128, 196, 58, '#8c5f3a');
  roundRect(ctx, 40, 160, 108, 176, 48, '#bfe6f2');
  circle(ctx, 116, 196, 17, '#ffd166');
  cloud(ctx, 76, 214, 0.42, 'rgba(255,255,255,0.9)');
  poly(ctx, [[40, 336], [40, 296], [92, 268], [148, 300], [148, 336]], '#8fd0a8');
  line(ctx, 94, 162, 94, 336, '#8c5f3a', 6);
  line(ctx, 42, 248, 146, 248, '#8c5f3a', 6);
  rect(ctx, 24, 340, 140, 12, '#a8743f');
  // hanging sign (difference: word and color at 104,110)
  line(ctx, 66, 44, 66, 78, '#6e4a3a', 3);
  line(ctx, 142, 44, 142, 78, '#6e4a3a', 3);
  roundRect(ctx, 44, 78, 120, 62, 12, twin ? '#2a9d8f' : '#c1443c');
  roundRect(ctx, 52, 86, 104, 46, 8, '#fdf3dd');
  ctx.fillStyle = twin ? '#2a9d8f' : '#c1443c';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(twin ? 'FRESH' : 'OPEN', 104, 121);
  // pendant lamps (difference: the middle one at 300,66 is out on the twin)
  for (const [lx, isDiff] of [[196, false], [300, true], [404, false]]) {
    line(ctx, lx, 0, lx, 46, '#5e4632', 3);
    const lit = !(isDiff && twin);
    if (lit) glowDot(ctx, lx, 74, 52, 'rgba(255,205,110,0.65)');
    poly(ctx, [[lx - 26, 72], [lx + 26, 72], [lx + 12, 44], [lx - 12, 44]], '#33526e');
    circle(ctx, lx, 76, 9, lit ? '#fff3b0' : '#9a938a');
  }
  // wall clock (difference: hands at 498,92 show another hour)
  circle(ctx, 498, 92, 40, '#6e4a3a');
  circle(ctx, 498, 92, 34, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 498 + Math.cos(a) * 27, 92 + Math.sin(a) * 27,
      498 + Math.cos(a) * 31, 92 + Math.sin(a) * 31, '#6e4a3a', 2.4);
  }
  const hourA = (twin ? 4.2 : 7.1) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (twin ? 35 : 5) / 60 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 498, 92, 498 + Math.cos(hourA) * 18, 92 + Math.sin(hourA) * 18, '#3a2c22', 5);
  line(ctx, 498, 92, 498 + Math.cos(minA) * 27, 92 + Math.sin(minA) * 27, '#3a2c22', 3.4);
  circle(ctx, 498, 92, 4, '#c1443c');
  // bread shelves, center-left
  function loaf(x, y, s, tone) {
    ellipse(ctx, x, y, 26 * s, 15 * s, tone);
    ellipse(ctx, x, y - 4 * s, 22 * s, 12 * s, tone);
    for (let i = -1; i <= 1; i++) {
      line(ctx, x + i * 12 * s - 4, y - 13 * s, x + i * 12 * s + 4, y - 6 * s,
        'rgba(255,240,210,0.85)', 2.6 * s);
    }
  }
  function croissant(x, y, s) {
    ctx.beginPath();
    ctx.arc(x, y, 16 * s, Math.PI * 0.15, Math.PI * 0.85, true);
    ctx.strokeStyle = '#d98e4a';
    ctx.lineWidth = 11 * s;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 16 * s, Math.PI * 0.3, Math.PI * 0.7, true);
    ctx.strokeStyle = '#b56a30';
    ctx.lineWidth = 3 * s;
    ctx.stroke();
  }
  for (const sy of [216, 282]) {
    rect(ctx, 176, sy, 236, 10, '#8c5f3a');
    poly(ctx, [[188, sy + 10], [204, sy + 10], [188, sy + 28]], '#6e4a3a');
    poly(ctx, [[400, sy + 10], [384, sy + 10], [400, sy + 28]], '#6e4a3a');
  }
  // top shelf loaves (difference: one loaf at 196,196 is missing on the twin)
  if (!twin) loaf(196, 198, 1, '#c97e3f');
  loaf(252, 198, 1, '#d98e4a');
  loaf(308, 198, 0.95, '#b56a30');
  croissant(362, 204, 1);
  croissant(396, 204, 0.9);
  loaf(206, 264, 0.95, '#d98e4a');
  croissant(262, 270, 1);
  loaf(316, 264, 1, '#c97e3f');
  croissant(372, 270, 0.95);
  // jam jars on a high shelf right (difference: jar flavor at 428,208)
  rect(ctx, 424, 228, 150, 9, '#8c5f3a');
  const jarTones = ['#c1443c', '#e8833a', '#7a4a9e', '#c1443c'];
  jarTones.forEach((tone, i) => {
    const jx = 442 + i * 36;
    const fill = i === 0 && twin ? '#2a9d8f' : tone;
    roundRect(ctx, jx - 13, 188, 26, 40, 6, fill);
    rect(ctx, jx - 14, 180, 28, 10, '#e8d9b8');
    rect(ctx, jx - 9, 200, 18, 16, 'rgba(253,246,227,0.9)');
    circle(ctx, jx, 208, 4.5, fill);
  });
  // chalk menu board
  roundRect(ctx, 448, 262, 118, 92, 8, '#3d4a44');
  ctx.strokeStyle = '#8c5f3a';
  ctx.lineWidth = 6;
  ctx.strokeRect(448, 262, 118, 92);
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('TODAY', 507, 288);
  ctx.font = '14px Georgia, serif';
  ctx.fillText('rye .... 4', 507, 312);
  ctx.fillText('plum ... 5', 507, 334);
  // counter
  rect(ctx, 170, 392, 330, 96, '#a8743f');
  rect(ctx, 158, 378, 354, 18, '#c98d54');
  for (let px = 196; px < 490; px += 48) line(ctx, px, 398, px, 482, 'rgba(90,55,30,0.4)', 3);
  // glass dome with cake (difference: cherry at 318,330 gone on the twin)
  ellipse(ctx, 318, 378, 66, 10, '#e8d9b8');
  rect(ctx, 312, 366, 12, 12, '#c9b48a');
  roundRect(ctx, 262, 330, 112, 38, 10, '#f7c8d8');
  roundRect(ctx, 262, 330, 112, 15, 8, '#fdf3f7');
  for (let i = 0; i < 6; i++) circle(ctx, 278 + i * 17, 352, 5, '#ef7fa8');
  if (!twin) {
    circle(ctx, 318, 324, 10, '#c9184a');
    circle(ctx, 314, 320, 3.4, 'rgba(255,255,255,0.8)');
    ctx.beginPath();
    ctx.arc(326, 312, 8, Math.PI * 0.9, Math.PI * 1.7);
    ctx.strokeStyle = '#4a7a3a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(318, 378, 72, Math.PI, 0);
  ctx.strokeStyle = 'rgba(190,225,240,0.75)';
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, 318, 300, 6, 'rgba(190,225,240,0.9)');
  // teapot and striped cup (difference: a stripe at 452,386)
  ellipse(ctx, 212, 362, 30, 20, '#2a9d8f');
  poly(ctx, [[240, 354], [262, 342], [244, 368]], '#2a9d8f');
  ctx.beginPath();
  ctx.arc(184, 358, 13, Math.PI * 0.5, Math.PI * 1.5);
  ctx.strokeStyle = '#2a9d8f';
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, 212, 340, 6, '#1f7a6e');
  roundRect(ctx, 430, 362, 44, 34, 6, '#fdf6e3');
  rect(ctx, 430, 370, 44, 7, '#c1443c');
  if (!twin) rect(ctx, 430, 384, 44, 7, '#c1443c');
  ctx.beginPath();
  ctx.arc(480, 378, 11, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.strokeStyle = '#e8d9b8';
  ctx.lineWidth = 5;
  ctx.stroke();
  ellipse(ctx, 452, 400, 32, 6, '#e8d9b8');
  const steam = Math.sin(time * 2.4) * 3;
  ctx.beginPath();
  ctx.moveTo(446, 356);
  ctx.quadraticCurveTo(446 + steam, 342, 448, 330);
  ctx.strokeStyle = 'rgba(160,150,140,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // shop cat on a rug (difference: a bow at 118,452 on the twin)
  ellipse(ctx, 118, 492, 84, 18, '#c1443c');
  ellipse(ctx, 118, 492, 64, 13, '#e8833a');
  ellipse(ctx, 118, 492, 42, 8, '#f3d3a8');
  ellipse(ctx, 112, 462, 44, 26, '#e8933f');
  circle(ctx, 140, 440, 24, '#f0a04b');
  poly(ctx, [[122, 424], [128, 402], [140, 420]], '#f0a04b');
  poly(ctx, [[146, 420], [158, 402], [162, 426]], '#f0a04b');
  poly(ctx, [[126, 420], [130, 408], [137, 419]], '#f7c8d8');
  poly(ctx, [[150, 418], [157, 408], [159, 422]], '#f7c8d8');
  ctx.beginPath();
  ctx.arc(132, 440, 6, Math.PI * 0.1, Math.PI * 0.9);
  ctx.strokeStyle = '#5e3a22';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(152, 440, 6, Math.PI * 0.1, Math.PI * 0.9);
  ctx.stroke();
  circle(ctx, 142, 450, 3.4, '#c9184a');
  ctx.beginPath();
  ctx.arc(66, 470, 26, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = '#e8933f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.stroke();
  line(ctx, 52, 452, 62, 462, '#b56a30', 5);
  if (twin) {
    poly(ctx, [[118, 452], [98, 438], [100, 462]], '#2a9d8f');
    poly(ctx, [[118, 452], [138, 438], [136, 462]], '#2a9d8f');
    circle(ctx, 118, 452, 7, '#1f7a6e');
  }
  // potted flower right (difference: bloom color at 536,448)
  poly(ctx, [[510, 470], [562, 470], [554, 512], [518, 512]], '#b56a4a');
  rect(ctx, 506, 458, 60, 14, '#c97e5a');
  line(ctx, 536, 458, 536, 420, '#4a7a3a', 4);
  ellipse(ctx, 518, 440, 13, 7, '#5e9e4a');
  ellipse(ctx, 554, 436, 13, 7, '#5e9e4a');
  const bloom = twin ? '#7a4a9e' : '#ef476f';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, 536 + Math.cos(a) * 13, 448 - 34 + Math.sin(a) * 13, 10, bloom);
  }
  circle(ctx, 536, 414, 9, '#ffd166');
  circle(ctx, 502, 428, 8, '#f78c6b');
  circle(ctx, 570, 424, 8, '#f78c6b');
  // wheat sheaf by the counter
  for (let i = -2; i <= 2; i++) {
    line(ctx, 540, 400, 540 + i * 12, 330, '#d9a44a', 3);
    ellipse(ctx, 540 + i * 12, 322, 6, 14, '#e8bc6a');
  }
  poly(ctx, [[522, 400], [558, 400], [550, 430], [530, 430]], '#8c5f3a');
}

// ---------------------------------------------------------------- garden
function drawGarden(ctx, twin, time) {
  skyGradient(ctx, [[0, '#101736'], [0.55, '#1d2a52'], [1, '#2c4470']], 400);
  // stars (difference: the bright one at 330,62 is gone on the twin)
  const stars = seeded(123);
  for (let i = 0; i < 110; i++) {
    const sx = stars() * PANEL_W;
    const sy = stars() * 300;
    const sr = 0.8 + stars() * 1.8;
    circle(ctx, sx, sy, sr, `rgba(230,240,255,${0.35 + stars() * 0.6})`);
  }
  if (!twin) {
    glowDot(ctx, 330, 62, 30, 'rgba(200,225,255,0.8)');
    poly(ctx, [[330, 44], [334, 58], [348, 62], [334, 66], [330, 80], [326, 66], [312, 62], [326, 58]], '#ffffff');
  }
  // moon (difference: turns amber on the twin)
  glowDot(ctx, 92, 78, 74, twin ? 'rgba(255,190,100,0.55)' : 'rgba(210,230,255,0.5)');
  circle(ctx, 92, 78, 34, twin ? '#ffb454' : '#f4f0dc');
  circle(ctx, 108, 66, 29, '#141c3e');
  circle(ctx, 78, 92, 5, twin ? 'rgba(200,120,50,0.5)' : 'rgba(180,190,200,0.55)');
  cloud(ctx, 210, 92, 0.7, 'rgba(40,55,100,0.8)');
  cloud(ctx, 470, 70, 0.85, 'rgba(34,48,92,0.85)');
  // distant pine silhouettes
  function pine(x, base, h, tone) {
    rect(ctx, x - 4, base - h * 0.22, 8, h * 0.22, '#1a2440');
    for (let i = 0; i < 3; i++) {
      const w = h * (0.42 - i * 0.1);
      const y = base - h * 0.18 - i * h * 0.26;
      poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x, y - h * 0.34]], tone);
    }
  }
  pine(40, 392, 170, '#16264a');
  pine(560, 396, 190, '#142240');
  pine(505, 392, 130, '#1a2c54');
  pine(150, 396, 120, '#1a2c54');
  // blossom tree left (difference: cluster shade at 140,196)
  ctx.beginPath();
  ctx.moveTo(118, 400);
  ctx.quadraticCurveTo(126, 300, 104, 236);
  ctx.strokeStyle = '#3a2a3e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(112, 290);
  ctx.quadraticCurveTo(160, 250, 196, 224);
  ctx.lineWidth = 10;
  ctx.stroke();
  const blossomTone = twin ? '#b388e8' : '#f2a7c3';
  const clusters = [[104, 208, 44], [156, 188, 40], [196, 222, 34], [128, 158, 36], [72, 244, 32]];
  clusters.forEach(([cx, cy, cr], i) => {
    const tone = i === 1 ? blossomTone : '#e88fb4';
    circle(ctx, cx, cy, cr, tone);
    circle(ctx, cx - cr * 0.4, cy + cr * 0.3, cr * 0.62, '#f7c3d8');
    circle(ctx, cx + cr * 0.42, cy - cr * 0.28, cr * 0.55, tone);
  });
  const petals = seeded(55);
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, 60 + petals() * 220, 240 + petals() * 180, 4, 2.6, 'rgba(247,195,216,0.8)');
  }
  // garden gate with banner (difference: banner flips at 268,150)
  rect(ctx, 216, 168, 14, 210, '#8c3548');
  rect(ctx, 330, 168, 14, 210, '#8c3548');
  rect(ctx, 196, 140, 168, 16, '#a83e54');
  rect(ctx, 208, 176, 144, 12, '#a83e54');
  poly(ctx, [[196, 140], [364, 140], [348, 124], [212, 124]], '#7a2c40');
  if (twin) {
    poly(ctx, [[292, 188], [244, 200], [292, 214]], '#2ec4b6');
    line(ctx, 292, 188, 292, 240, '#c9a06a', 3);
  } else {
    poly(ctx, [[268, 188], [316, 200], [268, 214]], '#ffd166');
    line(ctx, 268, 188, 268, 240, '#c9a06a', 3);
  }
  circle(ctx, 280, 252, 13, '#f7ead9');
  circle(ctx, 280, 252, 8, '#e88fb4');
  // hanging paper lanterns (difference: one at 452,168 is dark)
  function lantern(x, y, lit, tone) {
    line(ctx, x, y - 64, x, y - 26, 'rgba(200,210,240,0.5)', 2);
    if (lit) glowDot(ctx, x, y, 52, 'rgba(255,190,100,0.65)');
    ellipse(ctx, x, y, 25, 29, lit ? tone : '#4a4a62');
    for (const off of [-15, -7, 0, 7, 15]) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.abs(off) + 6, 29, 0, 0, Math.PI * 2);
      ctx.strokeStyle = lit ? 'rgba(160,80,40,0.45)' : 'rgba(20,20,40,0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    rect(ctx, x - 9, y - 33, 18, 7, '#8c3548');
    rect(ctx, x - 9, y + 26, 18, 7, '#8c3548');
    line(ctx, x, y + 33, x, y + 48, '#c1443c', 3);
    circle(ctx, x, y + 52, 4, '#ffd166');
  }
  lantern(392, 190, true, '#ffb454');
  lantern(452, 168, !twin, '#ff8f6b');
  lantern(516, 206, true, '#ffd166');
  lantern(190, 320, true, '#ff8f6b');
  // stone shrine left (difference: ribbon color at 78,356)
  rect(ctx, 48, 392, 62, 14, '#5a6478');
  rect(ctx, 56, 344, 46, 50, '#6e7890');
  rect(ctx, 64, 356, 30, 28, '#39415a');
  poly(ctx, [[42, 344], [116, 344], [96, 322], [62, 322]], '#4a546e');
  circle(ctx, 79, 314, 8, '#6e7890');
  poly(ctx, [[78, 356], [58, 344], [60, 366]], twin ? '#2ec4b6' : '#ef476f');
  poly(ctx, [[78, 356], [98, 344], [96, 366]], twin ? '#2ec4b6' : '#ef476f');
  circle(ctx, 78, 356, 6, twin ? '#1f8a80' : '#c9184a');
  glowDot(ctx, 79, 370, 22, 'rgba(255,200,110,0.55)');
  circle(ctx, 79, 370, 4.5, '#fff3b0');
  // ground and pond
  rect(ctx, 0, 400, PANEL_W, 120, '#1d3a3a');
  ellipse(ctx, 330, 472, 270, 56, '#274b6e');
  ellipse(ctx, 330, 466, 252, 48, '#2f5a84');
  const ripples = seeded(31);
  for (let i = 0; i < 34; i++) {
    const rx = 110 + ripples() * 440;
    const ry = 432 + ripples() * 74;
    line(ctx, rx, ry, rx + 14 + ripples() * 22, ry, 'rgba(170,215,255,0.35)', 2);
  }
  ellipse(ctx, 120, 438, 40, 10, 'rgba(244,240,220,0.28)');
  // red bridge over the pond
  ctx.beginPath();
  ctx.arc(330, 512, 150, Math.PI * 1.18, Math.PI * 1.82);
  ctx.strokeStyle = '#a83e54';
  ctx.lineWidth = 15;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(330, 512, 150, Math.PI * 1.18, Math.PI * 1.82);
  ctx.strokeStyle = '#c1443c';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.2 + i * 0.1);
    const bx = 330 + Math.cos(a) * 150;
    const by = 512 + Math.sin(a) * 150;
    line(ctx, bx, by - 4, bx, by - 30, '#8c3548', 6);
    circle(ctx, bx, by - 33, 5, '#ffd166');
  }
  // koi (difference: spots at 356,452 change color)
  function koi(x, y, angle, body, spot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ellipse(ctx, 0, 0, 27, 11, body);
    poly(ctx, [[-25, 0], [-42, -12], [-42, 12]], body);
    circle(ctx, -6, -3, 7, spot);
    circle(ctx, 9, 4, 5.5, spot);
    circle(ctx, 18, -3, 3, '#14203a');
    ctx.restore();
  }
  koi(356, 452, 0.25, '#f7ead9', twin ? '#2a9d8f' : '#e4572e');
  koi(238, 488, -0.4, '#e4572e', '#f7ead9');
  koi(462, 424, 2.7, '#f2b04b', '#c1443c');
  // lily pads (difference: the pad at 486,478 drifted away)
  function lily(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = '#3e8e5a';
    ctx.fill();
    circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.22, '#f7c3d8');
  }
  lily(150, 446, 21);
  lily(520, 438, 17);
  if (!twin) lily(486, 478, 23);
  lily(286, 428, 14);
  // stepping stones and a frog (difference: frog added at 168,470)
  ellipse(ctx, 168, 486, 42, 15, '#5a6478');
  ellipse(ctx, 168, 480, 36, 12, '#6e7890');
  ellipse(ctx, 96, 502, 34, 12, '#5a6478');
  if (twin) {
    ellipse(ctx, 168, 468, 17, 12, '#5ec95e');
    circle(ctx, 158, 456, 7, '#5ec95e');
    circle(ctx, 178, 456, 7, '#5ec95e');
    circle(ctx, 158, 455, 3.2, '#14203a');
    circle(ctx, 178, 455, 3.2, '#14203a');
    ctx.beginPath();
    ctx.arc(168, 466, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = '#2c6e2c';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ellipse(ctx, 168, 474, 10, 6, '#d8f3c8');
  }
  // fireflies (difference: an extra one at 520,300)
  const flies = seeded(77);
  for (let i = 0; i < 16; i++) {
    const fx = 30 + flies() * 536;
    const fy = 250 + flies() * 190;
    const pulse = 0.55 + 0.45 * Math.sin(time * 2 + i * 1.7);
    glowDot(ctx, fx, fy, 13, `rgba(220,255,160,${0.5 * pulse})`);
    circle(ctx, fx, fy, 2.4, '#eaffb0');
  }
  if (twin) {
    glowDot(ctx, 520, 300, 24, 'rgba(220,255,160,0.85)');
    circle(ctx, 520, 300, 4, '#f4ffd0');
  }
  // grass tufts and garden flowers along the bank
  const grass = seeded(19);
  for (let i = 0; i < 60; i++) {
    const gx = grass() * PANEL_W;
    const gy = 404 + grass() * 26;
    line(ctx, gx, gy, gx - 4, gy - 13, '#2e6e5a', 2.4);
    line(ctx, gx, gy, gx + 4, gy - 15, '#37916e', 2.4);
  }
  const bloomTones = ['#ef7fa8', '#ffd166', '#b388e8', '#f78c6b'];
  for (let i = 0; i < 22; i++) {
    const fx = 16 + grass() * 564;
    const fy = 408 + grass() * 20;
    circle(ctx, fx, fy, 4.4, bloomTones[i % 4]);
    circle(ctx, fx, fy, 1.8, '#fff3b0');
  }
}

const PAINTERS = { harbor: drawHarbor, bakery: drawBakery, garden: drawGarden };

export function drawScenePanel(ctx, level, side, x, y, time) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, PANEL_H, 18);
  ctx.clip();
  ctx.translate(x, y);
  PAINTERS[level.id](ctx, side === 1, time);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, PANEL_H, 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
