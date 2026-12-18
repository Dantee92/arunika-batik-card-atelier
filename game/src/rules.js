// ARUNIKA rules: seeded decks, legal plays, trick strength with the
// four motif powers, scoring, damage and puzzle judging.

import { SUITS, courtCost } from "./data.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function seedFromText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// A match deck is the 48 indigo cards; gold-foil twins live in the album
// and are unlocked by winning with their indigo counterpart.
export function buildDeck(rng) {
  const deck = [];
  for (let suit = 0; suit < 4; suit++)
    for (let rank = 1; rank <= 12; rank++)
      deck.push({ suit, rank, foil: false, id: suit * 12 + rank - 1 });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function sortHand(hand) {
  hand.sort((a, b) => a.suit - b.suit || a.rank - b.rank);
  return hand;
}

// You must follow the lead motif if you hold it. Court cards (10-12)
// also cost ink, so a court you cannot afford is not a legal play
// unless it is the only card of the lead motif you hold.
export function legalPlays(hand, leadSuit, ink) {
  let pool = hand.slice();
  if (leadSuit !== null && leadSuit !== undefined) {
    const follow = pool.filter((c) => c.suit === leadSuit);
    if (follow.length) pool = follow;
  }
  const affordable = pool.filter((c) => courtCost(c) <= ink);
  return affordable.length ? affordable : pool;
}

export function isLegal(hand, card, leadSuit, ink) {
  return legalPlays(hand, leadSuit, ink).includes(card);
}

// Strength of a card inside one trick, as [category, value]:
// trump beats lead motif beats off-motif. Motif powers bend this:
// Mendung Flow adds value when following, high Parang Slash rises to
// trump category, and a trump court still outranks a slash.
export function trickStrength(card, leadSuit, trumpSuit) {
  let category = 0;
  if (card.suit === leadSuit) category = 1;
  if (card.suit === trumpSuit) category = 2;
  let value = card.rank;
  if (card.suit === 0 && leadSuit === 0 && category < 2) value += 2; // Flow
  if (card.suit === 1 && card.rank >= 9 && category < 2) {
    category = 2; // Slash cuts into trump category
    value = card.rank - 2;
  }
  if (card.suit === trumpSuit && card.rank >= 10) value += 3; // trump courts hold
  return [category, value];
}

export function compareTrick(leadCard, followCard, trumpSuit) {
  const a = trickStrength(leadCard, leadCard.suit, trumpSuit);
  const b = trickStrength(followCard, leadCard.suit, trumpSuit);
  if (b[0] !== a[0]) return b[0] > a[0] ? "follow" : "lead";
  if (b[1] !== a[1]) return b[1] > a[1] ? "follow" : "lead";
  return "lead"; // exact tie: the leader's cloth holds
}

export function powerTriggered(card, leadSuit, trumpSuit, won) {
  if (card.suit === 0 && leadSuit === 0 && won) return "Flow";
  if (card.suit === 1 && card.rank >= 9 && trumpSuit !== 1 && won) return "Slash";
  if (card.suit === 2 && !won) return "Ward";
  if (card.suit === 3 && won) return "Starlight";
  return null;
}

// Score and damage for the trick winner. Streaks and Starlight feed
// the combo; damage grows with the winning margin.
export function trickReward(winnerCard, loserCard, streak, houseRule) {
  let score = winnerCard.rank + loserCard.rank;
  let combo = 0;
  if (streak >= 2) combo += (streak - 1) * 3;
  if (winnerCard.suit === 3) combo += houseRule === "star-double" ? 8 : 4;
  score += combo;
  let damage = 3 + Math.floor(Math.abs(winnerCard.rank - loserCard.rank) / 4);
  if (houseRule === "streak-double" && streak >= 2) damage *= 2;
  if (houseRule === "general" && winnerCard.owner === "rival") damage += 1;
  return { score, combo, damage };
}

export function describeStrength(card, leadSuit, trumpSuit) {
  const [cat, val] = trickStrength(card, leadSuit, trumpSuit);
  const tier = cat === 2 ? "trump strength" : cat === 1 ? "lead strength" : "off-motif";
  return `${SUITS[card.suit].short} ${card.rank} · ${tier} ${val}`;
}

// Puzzle judging: did the chosen card do the exact job asked?
export function judgePuzzle(puzzle, leadCard, chosen, hand, trumpSuit) {
  const result = compareTrick(leadCard, chosen, trumpSuit);
  const won = result === "follow";
  const legal = legalPlays(hand, leadCard.suit, 9);
  if (puzzle.goal === "win-cheap") {
    const winners = legal.filter((c) => compareTrick(leadCard, c, trumpSuit) === "follow");
    const cheapest = Math.min(...winners.map((c) => c.rank + (c.suit === trumpSuit ? 20 : 0)));
    return won && chosen.rank + (chosen.suit === trumpSuit ? 20 : 0) === cheapest;
  }
  if (puzzle.goal === "win-notrump") return won && chosen.suit !== trumpSuit;
  if (puzzle.goal === "lose-ward") return !won && chosen.suit === 2;
  if (puzzle.goal === "cut-trump")
    return won && chosen.suit === 1 && chosen.rank >= 9 && leadCard.suit === trumpSuit;
  if (puzzle.goal === "starlight") return won && chosen.suit === 3;
  return false;
}
