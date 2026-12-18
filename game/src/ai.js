// ARUNIKA rival minds: three readable tiers. The rival's intent line
// is computed from its real hand, so the player can counter it.

import { SUITS, courtCost } from "./data.js";
import { legalPlays, compareTrick, trickStrength } from "./rules.js";

function cardValue(card, trumpSuit) {
  let v = card.rank;
  if (card.suit === trumpSuit) v += 14;
  if (card.suit === 1 && card.rank >= 9) v += 6;
  if (card.rank >= 10) v += 3;
  return v;
}

// Tier 1 Apprentice: plays loosely, sometimes wastes trump.
// Tier 2 Artisan: wins as cheaply as possible, sheds low cards.
// Tier 3 Master: also protects trump courts, baits with low leads,
// and counts the scouted card the player can see.
export function chooseRivalCard(state, rng) {
  const hand = state.rivalHand;
  const lead = state.trick.playerCard || null;
  const legal = legalPlays(hand, lead ? lead.suit : null, state.rivalInk);
  const tier = state.tier;
  if (!legal.length) return hand[0];

  if (tier === 1) {
    const sorted = legal.slice().sort((a, b) => cardValue(a, state.trump) - cardValue(b, state.trump));
    if (rng() < 0.35) return sorted[Math.floor(rng() * sorted.length)];
    return sorted[0];
  }

  if (lead) {
    const winners = legal
      .filter((c) => compareTrick(lead, c, state.trump) === "follow")
      .sort((a, b) => cardValue(a, state.trump) - cardValue(b, state.trump));
    const losers = legal
      .filter((c) => compareTrick(lead, c, state.trump) !== "follow")
      .sort((a, b) => cardValue(a, state.trump) - cardValue(b, state.trump));
    if (winners.length) {
      const cheapest = winners[0];
      // A Master will not burn a trump court to win a tiny trick.
      if (tier === 3 && cheapest.suit === state.trump && cheapest.rank >= 11 && lead.rank <= 5 && losers.length)
        return losers[0];
      return cheapest;
    }
    // Cannot win: shed the least useful card, prefer a Kawung Ward.
    const ward = losers.find((c) => c.suit === 2);
    if (ward && tier >= 2) return ward;
    return losers[0] || legal[0];
  }

  // Rival leads. Masters bait with a low off-trump card to draw trump,
  // Artisans lead their strongest non-trump, Apprentices lead low.
  const nonTrump = legal.filter((c) => c.suit !== state.trump);
  const pool = nonTrump.length ? nonTrump : legal;
  if (tier === 3) {
    const bait = pool.slice().sort((a, b) => a.rank - b.rank)[0];
    const court = pool.find((c) => c.rank >= 11 && courtCost(c) <= state.rivalInk);
    if (state.trickNo >= 8 && court) return court;
    return bait;
  }
  if (tier === 2) {
    return pool.slice().sort((a, b) => b.rank - a.rank)[0];
  }
  return pool.slice().sort((a, b) => a.rank - b.rank)[0];
}

export function rivalIntent(state) {
  const hand = state.rivalHand;
  if (!hand.length) return "The rival studies the cloth…";
  const trumps = hand.filter((c) => c.suit === state.trump);
  const courts = hand.filter((c) => c.rank >= 10);
  const parang = hand.filter((c) => c.suit === 1 && c.rank >= 9);
  if (trumps.length >= 3)
    return `Intent: guards ${trumps.length} ${SUITS[state.trump].short} trump cards`;
  if (parang.length && state.trump !== 1)
    return "Intent: holds a Parang blade that cuts trump";
  if (courts.length >= 2)
    return `Intent: saving ${courts.length} court cards for late tricks`;
  if (trumps.length === 0)
    return `Intent: no ${SUITS[state.trump].short} trump left — press now!`;
  const strongest = hand.slice().sort((a, b) => b.rank - a.rank)[0];
  return `Intent: strongest cloth is ${SUITS[strongest.suit].short} ${strongest.rank}`;
}

// Hint for the player: the same cheap-win logic, explained in words.
export function hintForPlayer(state) {
  const lead = state.trick.rivalCard || null;
  const legal = legalPlays(state.playerHand, lead ? lead.suit : null, state.playerInk);
  if (!legal.length) return null;
  if (lead) {
    const winners = legal
      .filter((c) => compareTrick(lead, c, state.trump) === "follow")
      .sort((a, b) => cardValue(a, state.trump) - cardValue(b, state.trump));
    if (winners.length)
      return { card: winners[0], text: `Hint: ${SUITS[winners[0].suit].short} ${winners[0].rank} wins cheapest` };
    const ward = legal.find((c) => c.suit === 2);
    if (ward) return { card: ward, text: "Hint: you cannot win — play Kawung for the Ward" };
    const shed = legal.slice().sort((a, b) => cardValue(a, state.trump) - cardValue(b, state.trump))[0];
    return { card: shed, text: `Hint: shed ${SUITS[shed.suit].short} ${shed.rank}, keep your trump` };
  }
  const leadCard = legal
    .filter((c) => c.suit !== state.trump)
    .sort((a, b) => trickStrength(b, b.suit, state.trump)[1] - trickStrength(a, a.suit, state.trump)[1])[0]
    || legal[0];
  return { card: leadCard, text: `Hint: lead ${SUITS[leadCard.suit].short} ${leadCard.rank} to test the rival` };
}
