// ARUNIKA art: hand-drawn batik cloth, motif glyphs told apart by
// colour AND shape, legible cards, panels and buttons. All canvas.

import { SUITS, RANK_NAMES, courtCost } from "./data.js";

export const W = 1280;
export const H = 720;
export const GOLD = "#e8b64c";
export const CREAM = "#fff3d6";
export const INK_TEXT = "#2a1a12";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = "rgba(24,14,34,0.82)", stroke = "rgba(232,182,76,0.55)") {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color = CREAM, align = "left", weight = 700, font = "Georgia, 'Times New Roman', serif") {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, size, color = CREAM, lineHeight = 22, align = "left") {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = str.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, yy, size, color, align, 600);
      yy += lineHeight;
      line = word;
    } else line = test;
  }
  if (line) text(ctx, line, x, yy, size, color, align, 600);
  return yy;
}

// One motif glyph, drawn as pure shape: wave, blade, petal, star.
export function drawGlyph(ctx, suit, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = "round";
  if (suit === 0) {
    // Mega Mendung: three stacked cloud-wave arcs.
    for (let i = 0; i < 3; i++) {
      const yy = cy - r * 0.55 + i * r * 0.55;
      const rr = r * (0.95 - i * 0.22);
      ctx.beginPath();
      ctx.arc(cx, yy, rr, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.62, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit === 1) {
    // Parang: a diagonal blade flame.
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.75, cy + r * 0.85);
    ctx.quadraticCurveTo(cx - r * 0.1, cy - r * 0.2, cx + r * 0.8, cy - r * 0.9);
    ctx.quadraticCurveTo(cx + r * 0.25, cy + r * 0.25, cx + r * 0.55, cy + r * 0.85);
    ctx.quadraticCurveTo(cx - r * 0.1, cy + r * 0.45, cx - r * 0.75, cy + r * 0.85);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - r * 0.55, cy + r * 0.55, r * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3d6";
    ctx.fill();
  } else if (suit === 2) {
    // Kawung: four petals around a seed.
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const px = cx + Math.cos(a) * r * 0.52;
      const py = cy + Math.sin(a) * r * 0.52;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 0.52, r * 0.34, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Truntum: an eight-point star of small blossoms.
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.42;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3d6";
    ctx.fill();
  }
  ctx.restore();
}

// Repeating batik cloth: deep indigo-brown ground, kawung lattice,
// gold canting dots and a woven border. Deterministic, no images.
export function drawCloth(ctx, t = 0, showMat = false) {
  const grad = ctx.createRadialGradient(W / 2, H / 2 - 60, 120, W / 2, H / 2, 900);
  grad.addColorStop(0, "#3d2450");
  grad.addColorStop(0.55, "#2a1838");
  grad.addColorStop(1, "#170d22");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = 0.16;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 16; col++) {
      const cx = col * 86 + (row % 2 ? 43 : 0) + 10;
      const cy = row * 86 + 24;
      drawGlyph(ctx, (row + col) % 4, cx, cy, 21, (row + col) % 2 ? "#e8b64c" : "#9db8e8");
    }
  }
  ctx.restore();

  // Central woven mat where tricks are played (duel table only).
  if (showMat) {
  roundRect(ctx, 300, 168, 680, 300, 26);
  const mat = ctx.createLinearGradient(0, 168, 0, 468);
  mat.addColorStop(0, "rgba(94,52,28,0.92)");
  mat.addColorStop(1, "rgba(62,32,18,0.94)");
  ctx.fillStyle = mat;
  ctx.fill();
  ctx.strokeStyle = "rgba(232,182,76,0.8)";
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, 316, 184, 648, 268, 20);
  ctx.strokeStyle = "rgba(255,243,214,0.28)";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.globalAlpha = 0.14;
  drawGlyph(ctx, 2, W / 2, 318, 92, "#e8b64c");
  ctx.restore();
  }

  // Drifting gold motes, like dust in dawn light.
  ctx.save();
  ctx.fillStyle = "#ffd98a";
  for (let i = 0; i < 42; i++) {
    const x = ((i * 173 + t * (6 + (i % 5))) % (W + 40)) - 20;
    const y = (i * 97) % H + Math.sin(t * 0.7 + i) * 7;
    ctx.globalAlpha = 0.1 + (i % 4) * 0.05;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A single readable card. Rank and motif are huge; the motif pattern
// fills the body so suit reads by colour and shape at thumbnail size.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const lift = opts.lift || 0;
  y -= lift;
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0;
    y = 0;
  }
  // Shadow and body.
  roundRect(ctx, x + 4, y + 7, w, h, 13);
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.fill();
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, card.night ? "#4a2c17" : card.foil ? "#fff7dd" : "#fffaf0");
  body.addColorStop(1, card.night ? "#201106" : suit.pale);
  roundRect(ctx, x, y, w, h, 13);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = opts.glow ? "#ffd23c" : suit.deep;
  ctx.lineWidth = opts.glow ? 5 : 3;
  ctx.stroke();
  if (opts.glow) {
    ctx.shadowColor = "#ffd23c";
    ctx.shadowBlur = 22;
    roundRect(ctx, x, y, w, h, 13);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // Motif band across the middle.
  ctx.save();
  roundRect(ctx, x + 5, y + h * 0.3, w - 10, h * 0.42, 9);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x + 5, y + h * 0.3, w - 10, h * 0.42);
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 4; i++)
    drawGlyph(ctx, card.suit, x + w * (0.18 + i * 0.22), y + h * 0.51, w * 0.13, "#ffffff");
  ctx.restore();
  drawGlyph(ctx, card.suit, x + w / 2, y + h * 0.51, w * 0.3, "#ffffff");
  drawGlyph(ctx, card.suit, x + w / 2, y + h * 0.51, w * 0.3, suit.deep);

  // Rank corners, big enough to read when shrunk.
  const rankSize = Math.max(19, w * 0.34);
  text(ctx, String(card.rank), x + w * 0.17, y + h * 0.14, rankSize, card.night ? "#ffe9c4" : suit.ink, "center", 900);
  drawGlyph(ctx, card.suit, x + w * 0.17, y + h * 0.27, w * 0.1, suit.color);

  // Name and power tag.
  if (w >= 74) {
    text(ctx, RANK_NAMES[card.rank], x + w / 2, y + h * 0.83, Math.max(11, w * 0.135), card.night ? "#ffe9c4" : suit.ink, "center", 800);
    text(ctx, suit.short.toUpperCase(), x + w / 2, y + h * 0.925, Math.max(9, w * 0.11), card.night ? suit.pale : suit.deep, "center", 800);
  }
  const cost = courtCost(card);
  if (cost > 0 && w >= 60) {
    ctx.beginPath();
    ctx.arc(x + w - 15, y + 15, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#173a6e";
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(cost), x + w - 15, y + 16, 14, "#bfe2ff", "center", 900);
  }
  if (card.foil && w >= 74) {
    text(ctx, "GOLD FOIL", x + w / 2, y + 13, 9, "#9a6a14", "center", 900);
  }
  if (card.night && w >= 74) {
    text(ctx, "SOGAN NIGHT", x + w / 2, y + 13, 9, "#e8b64c", "center", 900);
  }
  if (opts.dim) {
    roundRect(ctx, x, y, w, h, 13);
    ctx.fillStyle = "rgba(20,12,28,0.48)";
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0;
    y = 0;
  }
  roundRect(ctx, x + 3, y + 6, w, h, 12);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#4a2566");
  grad.addColorStop(1, "#241038");
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 9);
  ctx.clip();
  ctx.globalAlpha = 0.5;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      drawGlyph(ctx, (r + c) % 4, x + w * (0.22 + c * 0.28), y + h * (0.16 + r * 0.23), w * 0.11, "#e8b64c");
  ctx.restore();
  drawGlyph(ctx, 3, x + w / 2, y + h / 2, w * 0.24, "#ffd98a");
  ctx.restore();
}

export function drawHeartBar(ctx, x, y, w, heart, maxHeart, color) {
  roundRect(ctx, x, y, w, 17, 8);
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fill();
  const frac = Math.max(0, Math.min(1, heart / maxHeart));
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 13, 6);
    ctx.fillStyle = color;
    ctx.fill();
  }
  text(ctx, `♥ ${Math.max(0, heart)} / ${maxHeart}`, x + w / 2, y + 9, 13, "#ffffff", "center", 900);
}

export function drawButton(ctx, state, id, x, y, w, h, label, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  state.buttons.push({ id, x, y, w, h, data: opts.data });
  roundRect(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) {
    grad.addColorStop(0, hover ? "#f4c65e" : "#e0a83c");
    grad.addColorStop(1, hover ? "#c98a24" : "#a96f16");
  } else {
    grad.addColorStop(0, hover ? "rgba(94,64,120,0.95)" : "rgba(52,34,72,0.92)");
    grad.addColorStop(1, hover ? "rgba(64,40,88,0.95)" : "rgba(36,22,52,0.92)");
  }
  ctx.fillStyle = opts.disabled ? "rgba(60,52,66,0.8)" : grad;
  ctx.fill();
  ctx.strokeStyle = opts.primary ? "#ffe1a0" : "rgba(232,182,76,0.65)";
  ctx.lineWidth = hover ? 2.6 : 1.6;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + (opts.sub ? h / 2 - 11 : h / 2 + 1), opts.size || 19,
    opts.primary ? "#331c04" : CREAM, "center", 900);
  if (opts.sub)
    text(ctx, opts.sub, x + w / 2, y + h / 2 + 15, 12.5, opts.primary ? "#5c3a08" : "#d8c49a", "center", 700);
}

export function drawAvatar(ctx, x, y, r, hue, initial, tier) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
  grad.addColorStop(0, hue);
  grad.addColorStop(1, "#1c1028");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawGlyph(ctx, tier % 4, x, y - r * 0.18, r * 0.42, "#fff3d6");
  text(ctx, initial, x, y + r * 0.55, r * 0.52, "#fff3d6", "center", 900);
}
