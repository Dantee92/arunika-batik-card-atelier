// ARUNIKA screens: title table, campaign map of 12 ateliers, the
// 96-card album with 24 achievements, the duel table itself, hand
// puzzles, and the victory / defeat endings.

import { SUITS, TIER_NAMES, cardName } from "./data.js";
import {
  ALL_ATELIERS as ATELIERS, ALL_ACHIEVEMENTS as ACHIEVEMENTS,
  ALL_MODES as MODES, collection144, scaleLine, artisanTitle,
  questForWeek, questProgress, nextCollectionMilestone, SCALE,
} from "./expansion.js";
import { legalPlays } from "./rules.js";
import { rivalIntent } from "./ai.js";
import {
  W, H, GOLD, CREAM, roundRect, panel, text, wrapText, drawGlyph,
  drawCard, drawCardBack, drawHeartBar, drawButton, drawAvatar,
} from "./art.js";

export function handCardRects(count) {
  const w = 118;
  const h = 168;
  const step = count > 6 ? 92 : 112;
  const total = w + step * (count - 1);
  const x0 = (W - total) / 2;
  return Array.from({ length: count }, (_, i) => ({ x: x0 + i * step, y: 522, w, h }));
}

function topBar(ctx, state, title) {
  panel(ctx, 0, -14, W, 72, "rgba(18,10,28,0.88)", "rgba(232,182,76,0.7)");
  drawGlyph(ctx, 3, 44, 29, 19, GOLD);
  text(ctx, title, 74, 30, 30, CREAM, "left", 900);
  text(ctx, scaleLine(), W - 24, 30, 17, "#ffd98a", "right", 900);
}

export function drawTitle(ctx, state) {
  topBar(ctx, state, "ARUNIKA");
  text(ctx, "BATIK CARD ATELIER", 56, 112, 54, CREAM, "left", 900);
  text(ctx, "A deckbuilding trick-taking duel of wax, dye and dawn light.", 58, 152, 20, "#e6d2a8", "left", 700);
  wrapText(ctx,
    "Follow the lead motif, cut trump with Parang, ward with Kawung, " +
    "and empty the rival atelier's heart before the tenth trick ends.",
    58, 188, 520, 17, "#cbb8e0", 25);

  // Six mode doors, each with its scale written on it. The two V2
  // doors (Grand Tour, Motif Draft) sit in the middle row so the
  // new content is impossible to miss from the menu.
  MODES.forEach((mode, i) => {
    const x = 56 + (i % 2) * 272;
    const y = 238 + Math.floor(i / 2) * 72;
    drawButton(ctx, state, "mode-" + mode.id, x, y, 256, 62, mode.name, {
      sub: mode.sub, primary: i === 0, size: 22,
    });
  });
  drawButton(ctx, state, "album", 56, 458, 256, 56, "Album · 144 Cards", { sub: `${state.save.album.length}/144 collected · 3 finishes`, size: 19 });
  drawButton(ctx, state, "help", 328, 458, 256, 56, "How to Play", { sub: "3-step tutorial", size: 19 });

  // Lifetime record and recent matches, straight from the save.
  panel(ctx, 56, 528, 528, 160);
  const s = state.save.stats;
  text(ctx, `Ateliers cleared ${state.save.cleared}/18   ·   ${artisanTitle(state.save.cleared)}   ·   Wins ${s.wins}/${s.duels}`, 80, 556, 18, "#ffd98a", "left", 900);
  text(ctx, `Tricks won ${s.tricksWon}/${s.tricksPlayed}   ·   Best combo x${s.bestCombo}   ·   Best score ${s.bestScore}`, 80, 586, 16, CREAM, "left", 700);
  const quest = questForWeek();
  const qp = questProgress(state.save, quest);
  text(ctx, `Weekly quest: ${quest.text} — ${qp.value}/${qp.goal}${qp.done ? " ✓" : ""}   ·   Achievements ${state.save.achievements.length}/36`,
    80, 612, 15, "#8fe3b0", "left", 800);
  const hist = state.save.history.slice(0, 2);
  if (!hist.length) text(ctx, "No duels yet — the dawn table is waiting.", 80, 644, 16, "#b9a6cf", "left", 700);
  hist.forEach((h, i) => {
    text(ctx, `${h.result}  ·  ${h.label}  ·  ${h.score} pts`, 80, 640 + i * 24, 15,
      h.result === "VICTORY" ? "#8fe3b0" : "#ff9d8a", "left", 700);
  });

  // A fan of the four motifs on the right: the whole game at a glance.
  const fan = [
    { suit: 0, rank: 12 }, { suit: 1, rank: 11 }, { suit: 2, rank: 10 }, { suit: 3, rank: 12 },
  ];
  fan.forEach((card, i) => {
    const bob = Math.sin(state.t * 1.6 + i * 1.3) * 6;
    drawCard(ctx, card, 660 + i * 138, 150 + bob, 150, 214, { angle: (i - 1.5) * 0.07 });
  });
  panel(ctx, 648, 410, 576, 278);
  text(ctx, "THE FOUR MOTIFS", 936, 442, 22, GOLD, "center", 900);
  SUITS.forEach((suit, i) => {
    const y = 486 + i * 48;
    drawGlyph(ctx, i, 700, y, 19, suit.color);
    text(ctx, `${suit.name} — ${suit.power}`, 734, y - 10, 18, CREAM, "left", 900);
    text(ctx, suit.powerText, 734, y + 13, 14.5, "#cbb8e0", "left", 600);
  });
}

export function drawCampaign(ctx, state) {
  topBar(ctx, state, "ARUNIKA · CAMPAIGN");
  text(ctx, "Eighteen ateliers: past the Dawn Palace to the Second Dawn", 56, 92, 24, CREAM, "left", 900);
  // Winding road of atelier nodes, three snake rows of six: the
  // V1 road to the Dawn Palace, then the V2 road beyond it.
  const nodePos = (i) => {
    const row = Math.floor(i / 6);
    const col = row % 2 === 0 ? i % 6 : 5 - (i % 6);
    return { x: 150 + col * 196, y: 168 + row * 138 };
  };
  ATELIERS.forEach((atelier, i) => {
    const { x, y } = nodePos(i);
    const cleared = i < state.save.cleared;
    const unlocked = i <= state.save.cleared;
    const selected = state.selectedAtelier === i;
    if (i > 0) {
      const prev = nodePos(i - 1);
      ctx.strokeStyle = i >= 12 ? "rgba(232,182,76,0.8)" : "rgba(232,182,76,0.45)";
      ctx.lineWidth = 4;
      ctx.setLineDash([2, 10]);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.arc(x, y, selected ? 44 : 39, 0, Math.PI * 2);
    ctx.fillStyle = cleared ? "#2e6e4e" : unlocked ? atelier.hue : "#3a3046";
    ctx.fill();
    ctx.strokeStyle = selected ? "#ffd23c" : GOLD;
    ctx.lineWidth = selected ? 5 : 2.6;
    ctx.stroke();
    drawGlyph(ctx, atelier.trump, x, y - 12, 20, "#fff3d6");
    text(ctx, String(i + 1), x, y + 22, 22, "#ffffff", "center", 900);
    text(ctx, atelier.city, x, y + 60, 14.5, unlocked ? CREAM : "#8d7fa3", "center", 800);
    state.buttons.push({ id: "atelier", x: x - 48, y: y - 48, w: 96, h: 96, data: i });
  });

  const a = ATELIERS[state.selectedAtelier];
  panel(ctx, 56, 548, 1168, 142);
  drawAvatar(ctx, 128, 619, 44, a.hue, a.rival[0], a.tier);
  text(ctx, `${state.selectedAtelier + 1}. ${a.name} — ${a.rival}`, 196, 584, 25, CREAM, "left", 900);
  text(ctx, `${a.city}  ·  Trump: ${SUITS[a.trump].name}  ·  Rival heart ♥${a.heart}  ·  ${TIER_NAMES[a.tier]} AI`,
    196, 618, 17, "#ffd98a", "left", 800);
  wrapText(ctx, "House rule: " + a.rule, 196, 650, 640, 16, "#cbb8e0", 22);
  const locked = state.selectedAtelier > state.save.cleared;
  drawButton(ctx, state, "start-campaign", 928, 578, 260, 76,
    locked ? "Locked" : "Start Duel", { sub: locked ? "clear the previous atelier" : "10 tricks · follow the motif", primary: !locked, disabled: locked, size: 24 });
  drawButton(ctx, state, "back", 1116, 84, 128, 46, "← Menu", { size: 17 });
}

export function drawAlbum(ctx, state) {
  topBar(ctx, state, "ARUNIKA · ALBUM");
  text(ctx, `Collection ${state.save.album.length} / 144 — next milestone ${nextCollectionMilestone(state.save.album.length)} · win tricks to dye new cards in`,
    56, 92, 19, CREAM, "left", 900);
  const cards = collection144();
  cards.forEach((card, i) => {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const x = 40 + col * 62;
    const y = 110 + row * 49;
    const owned = state.save.album.includes(card.id);
    if (owned) drawCard(ctx, card, x, y, 54, 44);
    else {
      roundRect(ctx, x, y, 54, 44, 8);
      ctx.fillStyle = "rgba(40,28,54,0.85)";
      ctx.fill();
      ctx.strokeStyle = "rgba(232,182,76,0.3)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      drawGlyph(ctx, card.suit, x + 27, y + 17, 11, "rgba(200,180,220,0.4)");
      text(ctx, String(card.rank), x + 27, y + 36, 13, "rgba(200,180,220,0.55)", "center", 900);
    }
  });
  text(ctx, "Rows 1-4 Indigo · rows 5-8 Gold Foil · rows 9-12 Sogan Night (combo x5 or Raja wins)", 40, 706, 14, "#b9a6cf", "left", 700);

  panel(ctx, 822, 118, 414, 576);
  text(ctx, `ACHIEVEMENTS ${state.save.achievements.length} / 36`, 1029, 150, 21, GOLD, "center", 900);
  ACHIEVEMENTS.forEach(([name], i) => {
    const col = Math.floor(i / 12);
    const row = i % 12;
    const x = 838 + col * 136;
    const y = 192 + row * 40;
    const got = state.save.achievements.includes(i);
    ctx.beginPath();
    ctx.arc(x + 11, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = got ? "#e0a83c" : "rgba(90,74,110,0.7)";
    ctx.fill();
    text(ctx, got ? "★" : "·", x + 11, y + 1, 13, got ? "#331c04" : "#b9a6cf", "center", 900);
    text(ctx, name, x + 24, y, 10.5, got ? CREAM : "#9a8ab0", "left", 700);
  });
  drawButton(ctx, state, "back", 1116, 84, 128, 46, "← Menu", { size: 17 });
}

function drawDuelPanels(ctx, state) {
  const m = state.match;
  // Rival panel, top left.
  panel(ctx, 18, 70, 262, 168);
  drawAvatar(ctx, 66, 118, 34, m.hue, m.rivalName[0], m.tier);
  text(ctx, m.rivalName, 112, 100, 19, CREAM, "left", 900);
  text(ctx, `${TIER_NAMES[m.tier]} rival · Score ${m.rivalScore}`, 112, 126, 14.5, "#ffd98a", "left", 800);
  drawHeartBar(ctx, 36, 152, 226, m.rivalHeart, m.rivalMaxHeart, "#d64533");
  text(ctx, `Ink ● ${m.rivalInk}    Tricks ${m.rivalTricks}`, 36, 196, 16, "#bfe2ff", "left", 900);
  text(ctx, m.houseRuleText, 36, 220, 12.5, "#b9a6cf", "left", 600);

  // Player panel, bottom left.
  panel(ctx, 18, 492, 262, 198);
  drawAvatar(ctx, 66, 540, 34, "#e0a83c", "W", 3);
  text(ctx, "Widya · Dawn Artisan", 112, 522, 16.5, CREAM, "left", 900);
  text(ctx, `Score ${m.playerScore} · Combo x${Math.max(1, m.streak)}`, 112, 548, 14.5, "#ffd98a", "left", 800);
  drawHeartBar(ctx, 36, 574, 226, m.playerHeart, m.playerMaxHeart, "#1f9d74");
  text(ctx, `Ink ● ${m.playerInk}    Tricks ${m.playerTricks}    Undo ${m.undos}`, 36, 618, 16, "#bfe2ff", "left", 900);
  text(ctx, "Keys 1-6 play · H hint · U undo · M mute", 36, 650, 12.5, "#b9a6cf", "left", 600);

  // Right rail: trump, trick, intent and table buttons.
  panel(ctx, 1000, 70, 262, 168);
  drawGlyph(ctx, m.trump, 1046, 112, 26, SUITS[m.trump].color);
  text(ctx, `TRUMP: ${SUITS[m.trump].name}`, 1084, 100, 18, CREAM, "left", 900);
  text(ctx, `Trick ${Math.min(m.trickNo, 10)} / 10 · Deck ${m.deck.length}`, 1084, 128, 15, "#ffd98a", "left", 800);
  wrapText(ctx, rivalIntent(m), 1024, 168, 220, 14.5, "#e6d2a8", 20);
  drawButton(ctx, state, "hint", 1000, 252, 124, 52, "Hint (H)", { size: 17 });
  drawButton(ctx, state, "undo", 1138, 252, 124, 52, `Undo ${m.undos}`, { size: 17, disabled: m.undos <= 0 });
  drawButton(ctx, state, "sound", 1000, 316, 124, 52, state.save.muted ? "Sound Off" : "Sound On", { size: 16 });
  drawButton(ctx, state, "back", 1138, 316, 124, 52, "← Menu", { size: 17 });
  panel(ctx, 1000, 492, 262, 198);
  text(ctx, m.modeLabel, 1131, 522, 18, GOLD, "center", 900);
  wrapText(ctx, m.message, 1024, 562, 216, 15.5, CREAM, 22);
}

export function drawDuel(ctx, state) {
  const m = state.match;
  topBar(ctx, state, "ARUNIKA — Batik Card Atelier");
  drawDuelPanels(ctx, state);

  // Rival hand across the top: backs, plus one scouted face-up card
  // the player is allowed to read and counter.
  const rivalCount = m.rivalHand.length;
  const rx0 = 640 - (rivalCount * 56) / 2;
  m.rivalHand.forEach((card, i) => {
    if (i !== m.scoutIndex)
      drawCardBack(ctx, rx0 + i * 56, 82, 62, 90, { angle: (i - rivalCount / 2) * 0.035 });
  });
  if (m.rivalHand[m.scoutIndex]) {
    const sx = rx0 + m.scoutIndex * 56 - 8;
    drawCard(ctx, m.rivalHand[m.scoutIndex], sx, 68, 78, 110, { glow: true });
    text(ctx, "SCOUTED", sx + 39, 192, 12, "#ffd23c", "center", 900);
  }
  text(ctx, `${m.rivalName.split(" ")[0]}'s hand · ${rivalCount} cards`, 640, 206, 14, "#e6d2a8", "center", 800);

  // The trick on the mat: both cloths face up, winner ringed in gold.
  const lead = m.trick.leader === "player" ? m.trick.playerCard : m.trick.rivalCard;
  if (m.trick.rivalCard) {
    const slide = Math.min(1, m.animT * 2.4);
    drawCard(ctx, m.trick.rivalCard, 492, 232 - (1 - slide) * 90, 128, 182,
      { glow: m.trickWinner === "rival", angle: -0.05 });
    text(ctx, m.rivalName.split(" ")[0], 556, 434, 15, "#ffb3a0", "center", 900);
  }
  if (m.trick.playerCard) {
    const slide = Math.min(1, m.animT * 2.4);
    drawCard(ctx, m.trick.playerCard, 660, 232 + (1 - slide) * 90, 128, 182,
      { glow: m.trickWinner === "player", angle: 0.05 });
    text(ctx, "Widya", 724, 434, 15, "#8fe3b0", "center", 900);
  }
  if (m.trick.rivalCard && m.trick.playerCard) {
    ctx.beginPath();
    ctx.arc(640, 322, 27, 0, Math.PI * 2);
    ctx.fillStyle = "#e0a83c";
    ctx.fill();
    ctx.strokeStyle = "#fff3d6";
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, "VS", 640, 323, 19, "#331c04", "center", 900);
  } else if (!lead) {
    text(ctx, m.turn === "player" ? "Your lead — tap a glowing card" : `${m.rivalName.split(" ")[0]} is choosing…`,
      640, 322, 24, "rgba(255,243,214,0.92)", "center", 900);
  }
  if (m.banner) {
    panel(ctx, 430, 446, 420, 44, "rgba(24,14,34,0.9)");
    text(ctx, m.banner, 640, 469, 19, "#ffd23c", "center", 900);
  }

  // Player hand: legal cards glow and lift on hover; illegal dim.
  const leadSuit = m.turn === "player" && m.trick.rivalCard ? m.trick.rivalCard.suit : null;
  const legal = m.turn === "player" ? legalPlays(m.playerHand, leadSuit, m.playerInk) : [];
  const rects = handCardRects(m.playerHand.length);
  m.playerHand.forEach((card, i) => {
    const r = rects[i];
    const isLegal = legal.includes(card);
    const hover = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w &&
      state.mouse.y >= r.y - 30 && state.mouse.y <= r.y + r.h;
    const hinted = m.hintCard === card;
    drawCard(ctx, card, r.x, r.y, r.w, r.h, {
      glow: hinted || (isLegal && hover) || (isLegal && m.turn === "player" && !m.trick.playerCard && i === m.selected),
      dim: m.turn === "player" && !isLegal,
      lift: hover && isLegal ? 26 : hinted ? 18 : 0,
      angle: (i - (m.playerHand.length - 1) / 2) * 0.028,
    });
    text(ctx, String(i + 1), r.x + r.w / 2, r.y + r.h + 14, 13, "#b9a6cf", "center", 800);
    state.buttons.push({ id: "card", x: r.x, y: r.y - 30, w: r.w, h: r.h + 30, data: i });
  });
  if (m.turn === "player" && leadSuit !== null)
    text(ctx, `Follow ${SUITS[leadSuit].name} if you can`, 640, 506, 16, "#ffd98a", "center", 900);
}

export function drawPuzzle(ctx, state) {
  const p = state.puzzle;
  topBar(ctx, state, "ARUNIKA · PUZZLE HAND");
  text(ctx, `Puzzle ${p.index + 1} / 24`, 56, 104, 30, CREAM, "left", 900);
  wrapText(ctx, p.def.text + ".", 56, 146, 560, 21, "#ffd98a", 29);
  drawGlyph(ctx, p.trump, 86, 232, 26, SUITS[p.trump].color);
  text(ctx, `Trump: ${SUITS[p.trump].name}`, 126, 232, 20, CREAM, "left", 900);
  text(ctx, `Solved ${state.save.puzzlesSolved.length} / 24 · Score ${p.score}`, 56, 286, 18, CREAM, "left", 800);
  wrapText(ctx, p.feedback || "The rival has led. Choose the one card in your hand that does the job exactly.",
    56, 340, 520, 17, "#cbb8e0", 25);
  drawButton(ctx, state, "puzzle-next", 56, 452, 240, 64, p.solved ? "Next Puzzle →" : "Skip Puzzle", { primary: p.solved, size: 20 });
  drawButton(ctx, state, "back", 1116, 84, 128, 46, "← Menu", { size: 17 });

  text(ctx, "Rival leads", 850, 150, 18, "#ffb3a0", "center", 900);
  drawCard(ctx, p.leadCard, 786, 176, 128, 182, { angle: -0.04 });
  text(ctx, cardName(p.leadCard), 850, 382, 16, CREAM, "center", 800);

  text(ctx, "Your hand — tap the answer", 640, 486, 19, "#8fe3b0", "center", 900);
  const rects = handCardRects(p.hand.length);
  p.hand.forEach((card, i) => {
    const r = rects[i];
    drawCard(ctx, card, r.x, r.y, r.w, r.h, {
      glow: p.chosen === card,
      dim: p.chosen && p.chosen !== card,
      lift: p.chosen === card ? 18 : 0,
    });
    state.buttons.push({ id: "puzzle-card", x: r.x, y: r.y - 24, w: r.w, h: r.h + 24, data: i });
  });
}

export function drawEnd(ctx, state) {
  const m = state.match;
  const won = m.result === "victory";
  topBar(ctx, state, "ARUNIKA — Batik Card Atelier");
  // Left: the ending the player just earned, huge and unmistakable.
  panel(ctx, 56, 96, 700, 470, won ? "rgba(24,52,36,0.9)" : "rgba(58,22,22,0.9)",
    won ? "#8fe3b0" : "#ff9d8a");
  drawGlyph(ctx, won ? 3 : 1, 406, 196, 52, won ? "#ffd23c" : "#ff9d8a");
  text(ctx, won ? "VICTORY" : "DEFEAT", 406, 292, 76, won ? "#ffd23c" : "#ff9d8a", "center", 900);
  text(ctx, won ? `${m.rivalName} bows to the dawn cloth.` : `${m.rivalName} keeps the atelier tonight.`,
    406, 348, 21, CREAM, "center", 800);
  text(ctx, `Score ${m.playerScore} — ${m.rivalScore}   ·   Tricks ${m.playerTricks} — ${m.rivalTricks}   ·   Heart ♥${Math.max(0, m.playerHeart)} — ♥${Math.max(0, m.rivalHeart)}`,
    406, 396, 19, "#ffd98a", "center", 900);
  if (m.unlocked && m.unlocked.length) {
    text(ctx, "New album cards dyed:", 406, 444, 17, CREAM, "center", 800);
    m.unlocked.slice(0, 4).forEach((card, i) => {
      drawCard(ctx, card, 406 - (Math.min(4, m.unlocked.length) * 86) / 2 + i * 86, 466, 76, 92);
    });
  } else {
    wrapText(ctx, won ? "The album grows with every trick you win." :
      "Study the rival's intent line, save trump courts, and try again.",
      406, 452, 560, 17, "#cbb8e0", 24, "center");
  }
  drawButton(ctx, state, "rematch", 120, 592, 250, 70, "Rematch", { primary: true, size: 23 });
  drawButton(ctx, state, "campaign", 396, 592, 250, 70, "Campaign Map", { size: 21 });
  drawButton(ctx, state, "back", 672, 592, 180, 70, "← Menu", { size: 21 });

  // Right: the other ending, kept in the atelier's ending gallery,
  // plus the match history so both outcomes are part of the game.
  panel(ctx, 792, 96, 432, 470);
  text(ctx, "ENDING GALLERY", 1008, 132, 19, GOLD, "center", 900);
  const otherWon = !won;
  panel(ctx, 828, 162, 360, 196, otherWon ? "rgba(24,52,36,0.85)" : "rgba(58,22,22,0.85)",
    otherWon ? "#8fe3b0" : "#ff9d8a");
  drawGlyph(ctx, otherWon ? 3 : 1, 1008, 222, 30, otherWon ? "#ffd23c" : "#ff9d8a");
  text(ctx, otherWon ? "VICTORY" : "DEFEAT", 1008, 282, 38, otherWon ? "#ffd23c" : "#ff9d8a", "center", 900);
  text(ctx, otherWon ? "Win a duel to hang this cloth." : "Lose a duel and this cloth hangs instead.",
    1008, 324, 14.5, CREAM, "center", 700);
  text(ctx, "RECENT MATCHES", 1008, 396, 16, GOLD, "center", 900);
  state.save.history.slice(0, 5).forEach((h, i) => {
    text(ctx, `${h.result} · ${h.label} · ${h.score}`, 1008, 432 + i * 27, 15,
      h.result === "VICTORY" ? "#8fe3b0" : "#ff9d8a", "center", 700);
  });
}

export function drawHelp(ctx, state) {
  ctx.fillStyle = "rgba(10,6,16,0.78)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 96, 700, 528, "rgba(28,18,42,0.97)");
  text(ctx, "HOW TO PLAY — 3 STEPS", 640, 150, 32, GOLD, "center", 900);
  const steps = [
    ["1 · FOLLOW THE MOTIF", "The leader plays a card. You must answer with the same motif if you hold it. Trump beats the lead motif; off-motif cloth cannot win."],
    ["2 · BEND THE RULES", "Mendung Flow +2 when following · high Parang Slash cuts trump · Kawung Ward pays ink when you lose · Truntum Starlight scores +4. Court cards 10-12 cost ink."],
    ["3 · EMPTY THE HEART", "Win tricks to deal damage and build combos. Empty the rival heart, or lead on heart after 10 tricks. One rival card is always scouted — read it and counter."],
  ];
  steps.forEach(([title, body], i) => {
    const y = 216 + i * 112;
    drawGlyph(ctx, i, 356, y + 18, 24, SUITS[i].color);
    text(ctx, title, 402, y, 21, CREAM, "left", 900);
    wrapText(ctx, body, 402, y + 38, 540, 16, "#cbb8e0", 23);
  });
  drawButton(ctx, state, "close-help", 490, 548, 300, 58, "Back to the Table", { primary: true, size: 20 });
}
