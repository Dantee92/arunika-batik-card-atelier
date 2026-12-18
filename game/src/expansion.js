// ARUNIKA expansion (V2): the road past the Dawn Palace.
//
// V1 ended at twelve ateliers and a 96-card album. This module adds
// the second half of the journey as real, playable content rather
// than bigger numbers on the same screens:
//
//   * six more campaign ateliers (18 total) in six more batik towns,
//     each with its own rival, locked trump and house rule;
//   * a third album finish, Sogan Night, taking the collection to
//     4 motifs x 12 ranks x 3 finishes = 144 cards;
//   * two new modes: Grand Tour, a three-rival gauntlet where your
//     heart carries between duels, and Motif Draft, where you pick
//     one of three court cards to weave into your opening hand;
//   * twelve more hand puzzles (24 total) and twelve more
//     achievements (36 total);
//   * twelve weekly quests and a ten-step artisan title ladder, so
//     the save file always has a next goal written on it.
//
// Everything here is data plus small pure helpers. The match engine
// in main.js and the screens in screens.js read from these tables;
// nothing in this file touches the canvas or localStorage.

import { ATELIERS, ACHIEVEMENTS, PUZZLES } from "./data.js";

// ------------------------------------------------------------------
// Scale counters, in one place so every screen quotes the same V2
// numbers: title bar, mode doors, album header, README.
// ------------------------------------------------------------------
export const SCALE = {
  ateliers: 18,
  cards: 144,
  modes: 6,
  achievements: 36,
  puzzles: 24,
  quests: 12,
  finishes: 3,
};

export function scaleLine() {
  return `${SCALE.ateliers} ATELIERS  ·  ${SCALE.cards} CARDS  ·  ` +
    `${SCALE.modes} MODES  ·  ${SCALE.achievements} ACHIEVEMENTS`;
}

// ------------------------------------------------------------------
// Six new ateliers past the Dawn Palace. The road turns from palace
// gold to night dye: sogan browns, coastal indigo, mountain mist.
// Hearts and tiers keep climbing; every house rule is one the match
// engine already knows how to enforce, so the text on the campaign
// map is a promise the duel keeps.
// ------------------------------------------------------------------
export const EXTRA_ATELIERS = [
  {
    name: "Sogan Night Works", rival: "Mbok Sogan", city: "Klaten",
    trump: 2, heart: 34, tier: 3, hue: "#7a4a21",
    rule: "Kawung is trump. Wards heal Mbok Sogan twice as fast.",
  },
  {
    name: "Tidepool Indigo Steps", rival: "Kapten Layar", city: "Jepara",
    trump: 0, heart: 35, tier: 3, hue: "#1d5f8a",
    rule: "Mega Mendung is trump, and Starlight scores double.",
  },
  {
    name: "Ember Parang Forge", rival: "Empu Wesi", city: "Banyuwangi",
    trump: 1, heart: 36, tier: 3, hue: "#a8321f",
    rule: "Parang is trump. Every trick Empu Wesi wins deals +1.",
  },
  {
    name: "Mist Kawung Terraces", rival: "Sinta Kabut", city: "Wonosobo",
    trump: 2, heart: 37, tier: 3, hue: "#2c7a5c",
    rule: "You start with 2 less heart in the mountain mist.",
  },
  {
    name: "Comet Truntum Observatory", rival: "Astronom Rara", city: "Salatiga",
    trump: 3, heart: 38, tier: 3, hue: "#6a3fb5",
    rule: "Truntum is trump. Combo streaks deal double damage.",
  },
  {
    name: "Arunika Second Dawn", rival: "The Last Artisan", city: "Arunika",
    trump: 3, heart: 42, tier: 3, hue: "#e8b64c",
    rule: "Trump shifts to the winning motif after each trick.",
  },
];

// The full eighteen-stop road the campaign map draws.
export const ALL_ATELIERS = [...ATELIERS, ...EXTRA_ATELIERS];

// House-rule ids for the six new stops, keyed by atelier index so
// main.js can merge them with the V1 rule table. Indexes 12..17 map
// onto the same engine effects the first twelve use: ward-double,
// star-double, general (+1 rival damage), streak-double and
// trump-shift. Atelier 15 (Mist Kawung) instead starts the player
// on lower heart, handled where the match is set up.
export const EXTRA_HOUSE_RULES = {
  12: ["ward-double", "House rule: rival Wards heal double"],
  13: ["star-double", "House rule: Starlight scores double"],
  14: ["general", "House rule: rival tricks deal +1"],
  16: ["streak-double", "House rule: streaks deal double"],
  17: ["trump-shift", "House rule: trump shifts each trick"],
};

// ------------------------------------------------------------------
// The 144-card album: three finishes of every motif and rank.
// Indigo ids 0..95 and Gold Foil ids 96..143 in V1 terms were
// actually 0..47 / 48..95; V2 keeps those ids stable so an old save
// still owns what it owned, and Sogan Night takes ids 96..143.
// ------------------------------------------------------------------
export const FINISH_NAMES = ["Indigo", "Gold Foil", "Sogan Night"];

export function albumCardId(suit, rank, finish) {
  return finish * 48 + suit * 12 + (rank - 1);
}

export function collection144() {
  const cards = [];
  for (let finish = 0; finish < 3; finish++) {
    for (let suit = 0; suit < 4; suit++) {
      for (let rank = 1; rank <= 12; rank++) {
        cards.push({
          suit,
          rank,
          finish,
          foil: finish === 1,
          night: finish === 2,
          id: albumCardId(suit, rank, finish),
        });
      }
    }
  }
  return cards;
}

// Which extra finishes a winning card dyes into the album. V1 gave
// the Gold Foil twin for a combo of 3+ or a court card; V2 adds the
// Sogan Night twin for the plays a crowd remembers: a combo of 5+,
// or winning a trick with a Raja. Returns album ids to unlock.
export function bonusFinishIds(winnerCard, streak) {
  const ids = [];
  if (streak >= 3 || winnerCard.rank >= 10) ids.push(winnerCard.id + 48);
  if (streak >= 5 || winnerCard.rank === 12) ids.push(winnerCard.id + 96);
  return ids;
}

// ------------------------------------------------------------------
// Twelve more achievements (indexes 24..35). Each names a thing the
// new content actually lets you do, so the album wall is a tour of
// the whole game: the long road, the gauntlet, the draft, the
// night finish, the deeper puzzle shelf.
// ------------------------------------------------------------------
export const EXTRA_ACHIEVEMENTS = [
  ["Past the Palace", "Clear atelier 13, beyond the Dawn Palace"],
  ["Second Dawn", "Clear all 18 ateliers"],
  ["Grand Tourist", "Win a full 3-rival Grand Tour"],
  ["Tour Survivor", "Reach the third Grand Tour rival"],
  ["Draft Weaver", "Win a Motif Draft duel"],
  ["Night Dyer", "Collect a Sogan Night album card"],
  ["Collector 120", "Collect 120 album cards"],
  ["Full Album 144", "Collect all 144 album cards"],
  ["Combo x7", "Win 7 tricks in a row"],
  ["Puzzle Sage", "Solve 16 hand puzzles"],
  ["Puzzle Grandmaster", "Solve all 24 hand puzzles"],
  ["Weekly Weaver", "Finish a weekly quest"],
];

export const ALL_ACHIEVEMENTS = [...ACHIEVEMENTS, ...EXTRA_ACHIEVEMENTS];

// ------------------------------------------------------------------
// Twelve more hand puzzles (indexes 12..23). Same five exact jobs
// as V1, dealt in a new order; main.js varies the ranks by cycle so
// the second dozen runs hotter than the first without ever dealing
// a rank above Raja.
// ------------------------------------------------------------------
export const EXTRA_PUZZLES = [
  { goal: "starlight", text: "Win with Truntum Starlight for bonus score" },
  { goal: "cut-trump", text: "Cut the trump lead with Parang Slash" },
  { goal: "lose-ward", text: "Lose the trick, but trigger a Kawung Ward" },
  { goal: "win-cheap", text: "Win the trick with the cheapest card that can" },
  { goal: "win-notrump", text: "Win without spending trump" },
  { goal: "cut-trump", text: "Cut the trump lead with Parang Slash" },
  { goal: "starlight", text: "Win with Truntum Starlight for bonus score" },
  { goal: "win-cheap", text: "Win the trick with the cheapest card that can" },
  { goal: "lose-ward", text: "Lose the trick, but trigger a Kawung Ward" },
  { goal: "win-notrump", text: "Win without spending trump" },
  { goal: "starlight", text: "Win with Truntum Starlight for bonus score" },
  { goal: "cut-trump", text: "Cut the trump lead with Parang Slash" },
];

export const ALL_PUZZLES = [...PUZZLES, ...EXTRA_PUZZLES];

// ------------------------------------------------------------------
// Six mode doors for the title screen. The two new doors say what
// is new about them right on the button, because a mode nobody can
// read from the menu might as well not exist.
// ------------------------------------------------------------------
export const ALL_MODES = [
  { id: "campaign", name: "Campaign", sub: "18 ateliers · 18 rivals" },
  { id: "duel", name: "Duel AI", sub: "3 rival tiers" },
  { id: "tour", name: "Grand Tour", sub: "3 rivals · heart carries" },
  { id: "draft", name: "Motif Draft", sub: "pick 1 of 3 courts" },
  { id: "daily", name: "Daily Motif", sub: "today's trump" },
  { id: "puzzle", name: "Puzzle Hand", sub: "24 exact-job puzzles" },
];

// ------------------------------------------------------------------
// Grand Tour: three rivals back to back. Your heart carries over
// (a win patches +6), the trump rotates through the motifs, and
// the tiers climb Apprentice -> Artisan -> Master so the gauntlet
// teaches before it tests. Score accumulates across all three.
// ------------------------------------------------------------------
export const TOUR_RIVALS = [
  { name: "Sari the Apprentice", tier: 1, heart: 20, trump: 0, hue: "#2f7fd0" },
  { name: "Dewi of Four Petals", tier: 2, heart: 26, trump: 2, hue: "#1f9d74" },
  { name: "Master Canting", tier: 3, heart: 32, trump: 3, hue: "#c9962e" },
];

export const TOUR_HEAL = 6;

// ------------------------------------------------------------------
// Motif Draft offers: three court cards, one per pick, drawn from a
// seeded pool so the choice is between motifs and powers, not
// between a good card and two blanks. The picked court replaces the
// lowest card of your opening hand and its ink cost is waived once
// (you drafted it; the atelier pays).
// ------------------------------------------------------------------
export const DRAFT_POOL = [
  { suit: 0, rank: 12 }, { suit: 0, rank: 11 }, { suit: 0, rank: 10 },
  { suit: 1, rank: 12 }, { suit: 1, rank: 11 }, { suit: 1, rank: 10 },
  { suit: 2, rank: 12 }, { suit: 2, rank: 11 }, { suit: 2, rank: 10 },
  { suit: 3, rank: 12 }, { suit: 3, rank: 11 }, { suit: 3, rank: 10 },
];

export function draftOffers(rng) {
  const pool = DRAFT_POOL.slice();
  const offers = [];
  const usedSuits = new Set();
  while (offers.length < 3 && pool.length) {
    const i = Math.floor(rng() * pool.length);
    const pick = pool.splice(i, 1)[0];
    if (usedSuits.has(pick.suit)) continue; // three motifs, three powers
    usedSuits.add(pick.suit);
    offers.push({ ...pick, foil: false, id: pick.suit * 12 + pick.rank - 1 });
  }
  return offers;
}

// ------------------------------------------------------------------
// Twelve weekly quests. One is live each week (picked by week
// number so every player sees the same one), each is checked
// against counters the save already keeps, and finishing one pays
// an achievement the first time. The quest text is written to be
// read at a glance on the title screen.
// ------------------------------------------------------------------
export const WEEKLY_QUESTS = [
  { id: "tricks-30", text: "Win 30 tricks this week", goal: 30, stat: "tricksWon" },
  { id: "duels-5", text: "Win 5 duels this week", goal: 5, stat: "wins" },
  { id: "combo-5", text: "Reach a x5 combo", goal: 5, stat: "bestCombo" },
  { id: "score-120", text: "Score 120+ in one duel", goal: 120, stat: "bestScore" },
  { id: "tricks-50", text: "Win 50 tricks this week", goal: 50, stat: "tricksWon" },
  { id: "duels-8", text: "Win 8 duels this week", goal: 8, stat: "wins" },
  { id: "combo-6", text: "Reach a x6 combo", goal: 6, stat: "bestCombo" },
  { id: "score-140", text: "Score 140+ in one duel", goal: 140, stat: "bestScore" },
  { id: "tricks-75", text: "Win 75 tricks this week", goal: 75, stat: "tricksWon" },
  { id: "duels-12", text: "Win 12 duels this week", goal: 12, stat: "wins" },
  { id: "combo-7", text: "Reach a x7 combo", goal: 7, stat: "bestCombo" },
  { id: "score-160", text: "Score 160+ in one duel", goal: 160, stat: "bestScore" },
];

export function questForWeek(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.floor((date.getTime() - start) / (7 * 24 * 3600 * 1000));
  return WEEKLY_QUESTS[week % WEEKLY_QUESTS.length];
}

export function questProgress(save, quest) {
  const value = save.stats[quest.stat] || 0;
  return { value: Math.min(value, quest.goal), goal: quest.goal, done: value >= quest.goal };
}

// ------------------------------------------------------------------
// Artisan title ladder: ten titles from first thread to Second
// Dawn, earned by ateliers cleared. Shown next to the player's
// name so campaign progress is a rank, not just a counter.
// ------------------------------------------------------------------
export const ARTISAN_TITLES = [
  [0, "Thread Novice"],
  [1, "Wax Apprentice"],
  [3, "Dye Hand"],
  [5, "Cloth Weaver"],
  [7, "Motif Reader"],
  [9, "Border Master"],
  [11, "Court Artisan"],
  [13, "Night Dyer"],
  [15, "Dawn Keeper"],
  [18, "Artisan of the Second Dawn"],
];

export function artisanTitle(cleared) {
  let title = ARTISAN_TITLES[0][1];
  for (const [need, name] of ARTISAN_TITLES)
    if (cleared >= need) title = name;
  return title;
}

// Collection milestones for the album header: the next round number
// worth chasing, so 87/144 reads as "13 to Collector 100" instead
// of a bare fraction.
export function nextCollectionMilestone(owned) {
  for (const mark of [24, 48, 64, 96, 120, 144])
    if (owned < mark) return mark;
  return 144;
}
