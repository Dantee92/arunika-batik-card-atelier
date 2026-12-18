// ARUNIKA Motif Draft screen (V2): pick one of three court cards
// to weave into your opening hand before the duel begins.
//
// The draft is the deckbuilding heart of the game made visible:
// three courts from three different motifs, each with its power
// written under it, and the trump for the coming duel already on
// the table so the pick is a real decision. A Truntum Ratu is a
// combo engine unless trump is Parang and a Slash can cut her; a
// Kawung Raja is insurance that pays ink even when he loses; a
// Mendung Senopati following the lead motif hits like a Raja.
//
// The picked card replaces the lowest card of the opening hand and
// its ink cost is waived the first time it is played — the atelier
// pays for cloth it offered you. That rule is printed on the
// screen, because a draft whose terms are hidden is just a slot
// machine with nicer curtains.

import { SUITS, cardName } from "./data.js";
import { SCALE, scaleLine } from "./expansion.js";
import { W, H, GOLD, CREAM, panel, text, wrapText, drawGlyph, drawCard, drawButton } from "./art.js";

// Where the three offer cards sit. Exported so the play-test driver
// and the screenshot staging agree with the renderer about what a
// tap on an offer means.
export function draftCardRects() {
  const w = 196;
  const h = 280;
  const gap = 64;
  const total = w * 3 + gap * 2;
  const x0 = (W - total) / 2;
  return [0, 1, 2].map((i) => ({ x: x0 + i * (w + gap), y: 196, w, h }));
}

function draftTopBar(ctx) {
  panel(ctx, 0, -14, W, 72, "rgba(18,10,28,0.88)", "rgba(232,182,76,0.7)");
  drawGlyph(ctx, 3, 44, 29, 19, GOLD);
  text(ctx, "ARUNIKA · MOTIF DRAFT", 74, 30, 30, CREAM, "left", 900);
  text(ctx, scaleLine(), W - 24, 30, 17, "#ffd98a", "right", 900);
}

// One line of honest advice per offer, computed from the trump the
// duel will use. The advice never lies: it only restates the motif
// power and whether this court is trump, can cut trump, or neither.
export function draftAdvice(card, trump) {
  const suit = SUITS[card.suit];
  if (card.suit === trump)
    return `${suit.power}: this court IS trump — almost nothing outranks it.`;
  if (card.suit === 1 && card.rank >= 9)
    return "Slash: rank 9+ Parang cuts straight through trump.";
  if (card.suit === 0)
    return "Flow: +2 strength when following Mega Mendung leads.";
  if (card.suit === 2)
    return "Ward: even losing with Kawung pays 2 ink and heals 1.";
  return "Starlight: winning with Truntum scores +4 and feeds combos.";
}

export function drawDraft(ctx, state) {
  const draft = state.draft;
  draftTopBar(ctx);
  text(ctx, "Weave one court into your opening hand", 640, 104, 34, CREAM, "center", 900);
  const trumpSuit = SUITS[draft.trump];
  drawGlyph(ctx, draft.trump, 470, 146, 20, trumpSuit.color);
  text(ctx, `Trump this duel: ${trumpSuit.name} — ${trumpSuit.power}. Pick the cloth that answers it.`,
    640, 146, 19, "#ffd98a", "center", 800);

  const rects = draftCardRects();
  draft.offers.forEach((card, i) => {
    const r = rects[i];
    const suit = SUITS[card.suit];
    const hover = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w &&
      state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
    // A soft plinth under each offer, tinted by its motif, so the
    // three choices read as three dye vats, not three rectangles.
    panel(ctx, r.x - 18, r.y - 18, r.w + 36, r.h + 118,
      hover ? "rgba(46,32,64,0.95)" : "rgba(28,18,42,0.9)", suit.color);
    drawCard(ctx, card, r.x, r.y, r.w, r.h, {
      glow: hover,
      lift: hover ? 12 : 0,
      angle: (i - 1) * 0.03,
    });
    text(ctx, cardName(card), r.x + r.w / 2, r.y + r.h + 30, 18, CREAM, "center", 900);
    text(ctx, `${suit.name} · ${suit.power}`, r.x + r.w / 2, r.y + r.h + 56, 15, suit.pale, "center", 800);
    wrapText(ctx, draftAdvice(card, draft.trump), r.x + 6, r.y + r.h + 82,
      r.w - 12, 13.5, "#cbb8e0", 18, "center");
    state.buttons.push({ id: "draft-pick", x: r.x - 18, y: r.y - 18, w: r.w + 36, h: r.h + 118, data: i });
  });

  panel(ctx, 290, 624, 700, 64);
  text(ctx, "The picked court replaces your lowest opening card. Its ink cost is waived once.",
    640, 648, 16.5, CREAM, "center", 800);
  text(ctx, `Motif Draft is one of ${SCALE.modes} modes · album ${state.save.album.length}/${SCALE.cards} · achievements ${state.save.achievements.length}/${SCALE.achievements}`,
    640, 674, 14.5, "#b9a6cf", "center", 700);
  drawButton(ctx, state, "back", 1116, 84, 128, 46, "← Menu", { size: 17 });
}

// Grand Tour interstitial: between gauntlet rivals the game shows
// the road so far — who bowed, who is next, how much heart the
// patch restored — instead of silently dealing a new duel. The
// player taps to continue, so the carry-over heart rule is seen
// working, not just described in the README.
export function drawTourGate(ctx, state) {
  const gate = state.tourGate;
  draftTopBar(ctx);
  text(ctx, `GRAND TOUR · RIVAL ${gate.stage + 1} OF 3`, 640, 120, 36, GOLD, "center", 900);
  text(ctx, gate.message, 640, 168, 21, CREAM, "center", 800);

  gate.rivals.forEach((rival, i) => {
    const x = 290 + i * 250;
    const done = i < gate.stage;
    const next = i === gate.stage;
    panel(ctx, x, 220, 220, 210,
      done ? "rgba(24,52,36,0.9)" : next ? "rgba(46,32,64,0.95)" : "rgba(28,18,42,0.85)",
      done ? "#8fe3b0" : next ? GOLD : "rgba(232,182,76,0.35)");
    drawGlyph(ctx, rival.trump, x + 110, 282, 30, SUITS[rival.trump].color);
    text(ctx, rival.name, x + 110, 338, 17, CREAM, "center", 900);
    text(ctx, `Trump: ${SUITS[rival.trump].name}`, x + 110, 366, 14.5, "#ffd98a", "center", 800);
    text(ctx, done ? "✓ bowed" : next ? "next at the table" : "waiting down the road",
      x + 110, 396, 14.5, done ? "#8fe3b0" : "#b9a6cf", "center", 800);
  });

  panel(ctx, 390, 472, 500, 92);
  text(ctx, `Your heart carries: ♥${gate.playerHeart} (patched +${gate.heal} for the win)`,
    640, 504, 19, "#8fe3b0", "center", 900);
  text(ctx, `Tour score so far: ${gate.score}`, 640, 536, 16.5, CREAM, "center", 800);
  drawButton(ctx, state, "tour-continue", 490, 592, 300, 66,
    gate.stage === 0 ? "Begin the Tour" : "Next Rival →", { primary: true, size: 22 });
  drawButton(ctx, state, "back", 1116, 84, 128, 46, "← Menu", { size: 17 });
}
