// ARUNIKA — Batik Card Atelier. Boot, match flow, puzzle flow,
// input (mouse, touch, keyboard) and the render loop.

import { SUITS, TIER_NAMES, courtCost, cardName } from "./data.js";
import {
  ALL_ATELIERS as ATELIERS, ALL_PUZZLES as PUZZLES, EXTRA_HOUSE_RULES,
  TOUR_RIVALS, TOUR_HEAL, draftOffers, bonusFinishIds,
  questForWeek, questProgress,
} from "./expansion.js";
import { drawDraft, drawTourGate } from "./draft.js";
import { makeRng, seedFromText, buildDeck, sortHand, legalPlays, compareTrick, powerTriggered, trickReward, judgePuzzle } from "./rules.js";
import { chooseRivalCard, hintForPlayer } from "./ai.js";
import { loadSave, storeSave, unlockAlbumCard, grantAchievement, recordMatch } from "./save.js";
import { setMuted, soundCard, soundWinTrick, soundLoseTrick, soundButton, soundVictory, soundDefeat, soundUnlock } from "./audio.js";
import { W, H, GOLD, CREAM, drawCloth, panel, text, drawButton, drawGlyph } from "./art.js";
import { drawTitle, drawCampaign, drawAlbum, drawDuel, drawPuzzle, drawEnd, drawHelp } from "./screens.js";
import { shotNameFromUrl, stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const state = {
  screen: "title",
  save: loadSave(),
  mouse: { x: -99, y: -99 },
  buttons: [],
  t: 0,
  selectedAtelier: 0,
  match: null,
  puzzle: null,
  showHelp: false,
  tierPick: false,
  rng: makeRng(Date.now() % 2147483647),
  view: { scale: 1, ox: 0, oy: 0 },
};
setMuted(state.save.muted);
state.selectedAtelier = Math.min(state.save.cleared, 17);

function save() {
  storeSave(state.save);
}

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function achievement(index) {
  if (grantAchievement(state.save, index)) {
    soundUnlock();
    save();
  }
}

function collectionAchievements() {
  const n = state.save.album.length;
  if (n >= 24) achievement(21);
  if (n >= 64) achievement(22);
  if (n >= 96) achievement(23);
  if (n >= 120) achievement(30);
  if (n >= 144) achievement(31);
  if (state.save.album.some((id) => id >= 96)) achievement(29); // Sogan Night
  if (questProgress(state.save, questForWeek()).done) achievement(35);
}

// ---------- match setup ----------

function houseRuleFor(mode, atelierIndex) {
  if (mode !== "campaign") return { id: "none", text: "House rule: none" };
  const rules = {
    3: ["ward-double", "House rule: rival Wards heal double"],
    4: ["star-double", "House rule: Starlight scores double"],
    8: ["general", "House rule: rival tricks deal +1"],
    9: ["streak-double", "House rule: streaks deal double"],
    11: ["trump-shift", "House rule: trump shifts each trick"],
  };
  const found = rules[atelierIndex] || EXTRA_HOUSE_RULES[atelierIndex];
  return found ? { id: found[0], text: found[1] } : { id: "none", text: "House rule: " + ATELIERS[atelierIndex].rule };
}

export function startMatch(opts) {
  const mode = opts.mode;
  const seed = opts.seed ?? Math.floor(Math.random() * 2147483647);
  state.rng = makeRng(seed);
  let rivalName = "Artisan Rival";
  let trump = Math.floor(state.rng() * 4);
  let rivalHeart = 24;
  let tier = opts.tier || 2;
  let hue = "#8b4fd8";
  let modeLabel = "DUEL AI";
  let playerHeart = 26;
  let rivalInk = 3;

  if (mode === "campaign") {
    const a = ATELIERS[opts.atelier];
    rivalName = a.rival;
    trump = a.trump;
    rivalHeart = a.heart;
    tier = a.tier;
    hue = a.hue;
    modeLabel = `CAMPAIGN ${opts.atelier + 1}/18`;
    if (opts.atelier === 5) rivalInk = 5;
    if (opts.atelier === 7 || opts.atelier === 15) playerHeart = 24;
  } else if (mode === "daily") {
    const today = new Date().toISOString().slice(0, 10);
    state.rng = makeRng(seedFromText("arunika-" + today));
    trump = seedFromText(today) % 4;
    rivalName = "Keeper of Today's Motif";
    rivalHeart = 26;
    tier = 2;
    hue = SUITS[trump].color;
    modeLabel = "DAILY MOTIF";
  } else if (mode === "tour") {
    const stage = opts.tourStage || 0;
    const rival = TOUR_RIVALS[stage];
    rivalName = rival.name;
    trump = rival.trump;
    rivalHeart = rival.heart;
    tier = rival.tier;
    hue = rival.hue;
    playerHeart = opts.carryHeart ?? 28;
    modeLabel = `GRAND TOUR ${stage + 1}/3`;
  } else if (mode === "draft") {
    rivalName = "Bimo the Artisan";
    trump = opts.trump ?? trump;
    rivalHeart = 28;
    tier = 2;
    hue = "#1f9d74";
    modeLabel = "MOTIF DRAFT";
  } else {
    rivalName = ["Sari the Apprentice", "Bimo the Artisan", "Master Canting"][tier - 1];
    rivalHeart = 20 + tier * 4;
    hue = ["#2f7fd0", "#1f9d74", "#c9962e"][tier - 1];
    modeLabel = `DUEL AI · ${TIER_NAMES[tier].toUpperCase()}`;
  }

  const deck = buildDeck(state.rng);
  const playerHand = sortHand(deck.splice(0, 6));
  const rivalHand = sortHand(deck.splice(0, 6));
  if (opts.draftCard) {
    // The drafted court replaces the lowest opening card; remove its
    // twin from the deck so the same cloth never appears twice.
    const twin = deck.findIndex((c) => c.id === opts.draftCard.id);
    if (twin >= 0) deck.splice(twin, 1);
    let lowest = 0;
    playerHand.forEach((c, i) => { if (c.rank < playerHand[lowest].rank) lowest = i; });
    playerHand[lowest] = { ...opts.draftCard };
    sortHand(playerHand);
  }
  const rule = houseRuleFor(mode, opts.atelier ?? -1);
  state.match = {
    mode, atelier: opts.atelier ?? -1, tier, trump, hue, modeLabel,
    rivalName, deck, playerHand, rivalHand,
    scoutIndex: Math.floor(state.rng() * rivalHand.length),
    playerHeart, playerMaxHeart: playerHeart,
    rivalHeart, rivalMaxHeart: rivalHeart,
    playerScore: opts.carryScore || 0, rivalScore: 0,
    tourStage: opts.tourStage || 0,
    draftCardId: opts.draftCard ? opts.draftCard.id : -1,
    playerInk: opts.draftCard ? 6 : 3, rivalInk,
    playerTricks: 0, rivalTricks: 0,
    trickNo: 1, streak: 0, bestStreak: 0,
    trick: { leader: "player", playerCard: null, rivalCard: null },
    trickWinner: null, turn: "player", timer: 0, animT: 1,
    banner: "",
    message: opts.draftCard
      ? `Trump is ${SUITS[trump].name}. Your drafted ${cardName(opts.draftCard)} is in hand, ink waived — tap a glowing card.`
      : `Trump is ${SUITS[trump].name}. You lead the first trick — tap a glowing card.`,
    undos: 2, snapshot: null, hintCard: null, selected: 0,
    houseRule: rule.id, houseRuleText: rule.text,
    flags: { courts: [], lowHeart: false },
    unlocked: [], result: null, recorded: false,
  };
  state.screen = "duel";
  state.tierPick = false;
  announce(state.match.message);
}

// ---------- trick flow ----------

function snapshotMatch() {
  const m = state.match;
  m.snapshot = JSON.parse(JSON.stringify({ ...m, snapshot: null, hintCard: null }));
}

function playPlayerCard(index) {
  const m = state.match;
  if (!m || m.turn !== "player") return false;
  const card = m.playerHand[index];
  if (!card) return false;
  const leadSuit = m.trick.rivalCard ? m.trick.rivalCard.suit : null;
  if (!legalPlays(m.playerHand, leadSuit, m.playerInk).includes(card)) {
    m.message = leadSuit !== null && card.suit !== leadSuit
      ? `You must follow ${SUITS[leadSuit].name} while you hold it.`
      : `That court card costs ${courtCost(card)} ink — you hold ${m.playerInk}.`;
    announce(m.message);
    return false;
  }
  snapshotMatch();
  m.playerHand.splice(index, 1);
  m.playerInk -= courtCost(card);
  if (card.rank >= 10 && !m.flags.courts.includes(card.rank)) m.flags.courts.push(card.rank);
  m.trick.playerCard = card;
  m.hintCard = null;
  m.animT = 0;
  soundCard(card.suit);
  if (m.trick.leader === "player") {
    m.turn = "rival-think";
    m.timer = 0.7;
    m.message = `${cardName(card)} leads. ${m.rivalName.split(" ")[0]} is reading your cloth…`;
  } else {
    m.turn = "resolving";
    m.timer = 0.55;
  }
  announce(m.message);
  return true;
}

function playRivalCard() {
  const m = state.match;
  const card = chooseRivalCard(m, state.rng);
  const index = m.rivalHand.indexOf(card);
  if (index >= 0) m.rivalHand.splice(index, 1);
  m.rivalInk = Math.max(0, m.rivalInk - courtCost(card));
  m.trick.rivalCard = card;
  m.animT = 0;
  soundCard(card.suit);
  if (m.trick.leader === "rival") {
    m.turn = "player";
    m.message = `${m.rivalName.split(" ")[0]} leads ${cardName(card)}. Follow ${SUITS[card.suit].name} if you can — the scouted card is face-up.`;
  } else {
    m.turn = "resolving";
    m.timer = 0.55;
  }
  announce(m.message);
}

function resolveTrick() {
  const m = state.match;
  const leadCard = m.trick.leader === "player" ? m.trick.playerCard : m.trick.rivalCard;
  const followCard = m.trick.leader === "player" ? m.trick.rivalCard : m.trick.playerCard;
  const followWins = compareTrick(leadCard, followCard, m.trump) === "follow";
  const winner = followWins ? (m.trick.leader === "player" ? "rival" : "player") : m.trick.leader;
  const winnerCard = winner === "player" ? m.trick.playerCard : m.trick.rivalCard;
  const loserCard = winner === "player" ? m.trick.rivalCard : m.trick.playerCard;
  winnerCard.owner = winner;
  m.trickWinner = winner;
  state.save.stats.tricksPlayed += 1;

  if (winner === "player") {
    m.streak += 1;
    m.bestStreak = Math.max(m.bestStreak, m.streak);
    m.playerTricks += 1;
    state.save.stats.tricksWon += 1;
    state.save.stats.bestCombo = Math.max(state.save.stats.bestCombo, m.streak);
  } else {
    m.streak = 0;
    m.rivalTricks += 1;
  }
  const reward = trickReward(winnerCard, loserCard, winner === "player" ? m.streak : 1, m.houseRule);
  const power = powerTriggered(winnerCard, leadCard.suit, m.trump, true);
  const loserPower = powerTriggered(loserCard, leadCard.suit, m.trump, false);

  if (winner === "player") {
    m.playerScore += reward.score;
    m.rivalHeart -= reward.damage;
    m.playerInk = Math.min(9, m.playerInk + 1);
    soundWinTrick(m.streak);
    achievement(0);
    if (power === "Flow") achievement(5);
    if (power === "Slash") achievement(6);
    if (power === "Starlight") achievement(8);
    if (m.streak >= 3) achievement(9);
    if (m.streak >= 5) achievement(10);
    if (m.streak >= 7) achievement(32);
    if (winnerCard.rank === 12) achievement(12);
    if (winnerCard.rank === 1) achievement(13);
    if (unlockAlbumCard(state.save, winnerCard.id)) m.unlocked.push({ ...winnerCard });
    for (const bonusId of bonusFinishIds(winnerCard, m.streak)) {
      if (unlockAlbumCard(state.save, bonusId))
        m.unlocked.push({ ...winnerCard, foil: bonusId < 96, night: bonusId >= 96, id: bonusId });
    }
    collectionAchievements();
  } else {
    m.rivalScore += reward.score;
    m.playerHeart -= reward.damage;
    m.rivalInk = Math.min(9, m.rivalInk + 1);
    soundLoseTrick();
  }
  if (loserPower === "Ward") {
    if (loserCard === m.trick.playerCard) {
      m.playerInk = Math.min(9, m.playerInk + 2);
      m.playerHeart = Math.min(m.playerMaxHeart, m.playerHeart + 1);
      achievement(7);
    } else {
      m.rivalInk = Math.min(9, m.rivalInk + 2);
      const heal = m.houseRule === "ward-double" ? 2 : 1;
      m.rivalHeart = Math.min(m.rivalMaxHeart, m.rivalHeart + heal);
    }
  }
  if (m.playerInk >= 8) achievement(15);
  if (m.playerHeart <= 5 && m.playerHeart > 0) m.flags.lowHeart = true;
  if (m.flags.courts.length >= 3) achievement(14);

  const powerText = power ? ` · ${power}!` : loserPower ? ` · ${loserPower}!` : "";
  m.banner = winner === "player"
    ? `You win the trick +${reward.score}${reward.combo ? ` (combo +${reward.combo})` : ""}${powerText}`
    : `${m.rivalName.split(" ")[0]} wins the trick +${reward.score}${powerText}`;
  m.message = `${cardName(winnerCard)} takes it, dealing ${reward.damage} heart damage.`;
  m.turn = "resolved";
  m.timer = 1.25;
  save();
  announce(m.banner);
}

function nextTrick() {
  const m = state.match;
  const winner = m.trickWinner;
  if (m.playerHeart <= 0 || m.rivalHeart <= 0 || m.trickNo >= 10) {
    endMatch();
    return;
  }
  if (m.houseRule === "trump-shift") {
    const winningCard = winner === "player" ? m.trick.playerCard : m.trick.rivalCard;
    m.trump = winningCard.suit;
  }
  m.trickNo += 1;
  m.trick = { leader: winner, playerCard: null, rivalCard: null };
  m.trickWinner = null;
  m.banner = "";
  if (m.deck.length && m.playerHand.length < 7) m.playerHand.push(m.deck.pop());
  if (m.deck.length && m.rivalHand.length < 7) m.rivalHand.push(m.deck.pop());
  sortHand(m.playerHand);
  sortHand(m.rivalHand);
  m.scoutIndex = m.rivalHand.length ? Math.floor(state.rng() * m.rivalHand.length) : -1;
  if (winner === "player") {
    m.turn = "player";
    m.message = `Trick ${m.trickNo}: you lead. Trump is ${SUITS[m.trump].name}.`;
  } else {
    m.turn = "rival-lead";
    m.timer = 0.8;
    m.message = `Trick ${m.trickNo}: ${m.rivalName.split(" ")[0]} leads.`;
  }
  announce(m.message);
}

function endMatch() {
  const m = state.match;
  let won;
  if (m.rivalHeart <= 0) won = true;
  else if (m.playerHeart <= 0) won = false;
  else if (m.playerHeart !== m.rivalHeart) won = m.playerHeart > m.rivalHeart;
  else won = m.playerScore >= m.rivalScore;
  m.result = won ? "victory" : "defeat";
  m.turn = "over";
  if (m.mode === "tour" && won && m.tourStage < 2) {
    // Gauntlet continues: heart carries, patched by the win, and
    // the gate screen shows the road before the next rival sits.
    if (m.tourStage === 1) achievement(27);
    state.tourGate = {
      stage: m.tourStage + 1,
      rivals: TOUR_RIVALS,
      playerHeart: Math.min(30, Math.max(1, m.playerHeart) + TOUR_HEAL),
      heal: TOUR_HEAL,
      score: m.playerScore,
      message: `${m.rivalName} bows. ${TOUR_RIVALS[m.tourStage + 1].name} is already shuffling.`,
    };
    soundVictory();
    state.screen = "tourgate";
    announce(state.tourGate.message);
    save();
    return;
  }
  if (!m.recorded) {
    m.recorded = true;
    const label = m.mode === "campaign" ? ATELIERS[m.atelier].name
      : m.mode === "daily" ? "Daily Motif"
      : m.mode === "tour" ? "Grand Tour"
      : m.mode === "draft" ? "Motif Draft" : `Duel AI ${TIER_NAMES[m.tier]}`;
    recordMatch(state.save, label, won, m.playerScore);
    if (won) {
      achievement(1);
      if (m.playerTricks >= 8) achievement(11);
      if (m.flags.lowHeart) achievement(16);
      if (m.playerHeart >= m.playerMaxHeart) achievement(17);
      if (m.mode === "campaign") {
        if (m.atelier === 0) achievement(2);
        if (m.atelier === 12) achievement(24);
        state.save.cleared = Math.max(state.save.cleared, Math.min(18, m.atelier + 1));
        if (state.save.cleared >= 6) achievement(3);
        if (state.save.cleared >= 12) achievement(4);
        if (state.save.cleared >= 18) achievement(25);
      }
      if (m.mode === "tour") achievement(26);
      if (m.mode === "draft") achievement(28);
      if (m.mode === "daily") {
        state.save.dailyDone = new Date().toISOString().slice(0, 10);
        achievement(18);
      }
    }
    save();
  }
  if (won) soundVictory();
  else soundDefeat();
  state.screen = "end";
  announce(won ? "Victory" : "Defeat");
}

function undoLastPlay() {
  const m = state.match;
  if (!m || !m.snapshot || m.undos <= 0) return;
  if (m.turn === "over") return;
  const undos = m.undos - 1;
  state.match = { ...m.snapshot, undos, snapshot: null };
  state.match.message = `Undone. ${undos} undo${undos === 1 ? "" : "s"} left — choose a different cloth.`;
  announce(state.match.message);
}

// ---------- puzzles ----------

function makePuzzle(index) {
  const def = PUZZLES[index];
  const bump = Math.floor(index / 4) % 3; // cycles run hotter, never past Raja
  let trump = 3;
  let leadCard;
  let hand;
  if (def.goal === "win-cheap") {
    trump = 3;
    leadCard = { suit: 0, rank: 6 + bump, foil: false, id: 5 + bump };
    hand = [
      { suit: 0, rank: 5 + bump, foil: false, id: 4 + bump },
      { suit: 0, rank: 7 + bump, foil: false, id: 6 + bump },
      { suit: 0, rank: 10 + bump, foil: false, id: 9 + bump },
      { suit: 3, rank: 12, foil: false, id: 47 },
      { suit: 1, rank: 12, foil: false, id: 23 },
    ];
  } else if (def.goal === "win-notrump") {
    trump = 3;
    leadCard = { suit: 1, rank: 8 + bump, foil: false, id: 19 + bump };
    hand = [
      { suit: 1, rank: 5, foil: false, id: 16 },
      { suit: 1, rank: 9 + bump, foil: false, id: 20 + bump },
      { suit: 1, rank: 12, foil: false, id: 23 },
      { suit: 3, rank: 11, foil: false, id: 46 },
      { suit: 0, rank: 12, foil: false, id: 11 },
    ];
  } else if (def.goal === "lose-ward") {
    trump = 3;
    leadCard = { suit: 1, rank: 10, foil: false, id: 21 };
    hand = [
      { suit: 2, rank: 3 + bump, foil: false, id: 26 + bump },
      { suit: 0, rank: 4, foil: false, id: 3 },
      { suit: 0, rank: 12, foil: false, id: 11 },
      { suit: 2, rank: 11, foil: false, id: 34 },
      { suit: 3, rank: 2, foil: false, id: 37 },
    ];
  } else if (def.goal === "cut-trump") {
    trump = 3;
    leadCard = { suit: 3, rank: 8 + Math.min(bump, 1), foil: false, id: 43 + Math.min(bump, 1) };
    hand = [
      { suit: 1, rank: 9, foil: false, id: 20 },
      { suit: 1, rank: 11 + Math.min(bump, 1), foil: false, id: 22 + Math.min(bump, 1) },
      { suit: 0, rank: 12, foil: false, id: 11 },
      { suit: 2, rank: 12, foil: false, id: 35 },
      { suit: 0, rank: 6, foil: false, id: 5 },
    ];
  } else {
    // starlight
    trump = 2;
    leadCard = { suit: 3, rank: 6 + bump, foil: false, id: 41 + bump };
    hand = [
      { suit: 3, rank: 4, foil: false, id: 39 },
      { suit: 3, rank: 8 + bump, foil: false, id: 43 + bump },
      { suit: 3, rank: 12, foil: false, id: 47 },
      { suit: 2, rank: 12, foil: false, id: 35 },
      { suit: 1, rank: 12, foil: false, id: 23 },
    ];
  }
  return {
    index, def, trump, leadCard, hand: sortHand(hand),
    chosen: null, solved: false, feedback: "", score: state.puzzle ? state.puzzle.score : 0,
  };
}

function startPuzzle(index) {
  state.puzzle = makePuzzle(index);
  state.screen = "puzzle";
}

function playPuzzleCard(index) {
  const p = state.puzzle;
  if (!p || p.solved) return;
  const card = p.hand[index];
  const legal = legalPlays(p.hand, p.leadCard.suit, 9);
  if (!legal.includes(card)) {
    p.feedback = `Illegal cloth: you must follow ${SUITS[p.leadCard.suit].name} while you hold it.`;
    return;
  }
  p.chosen = card;
  if (judgePuzzle(p.def, p.leadCard, card, p.hand, p.trump)) {
    p.solved = true;
    p.score += 100;
    p.feedback = `Exactly right — ${cardName(card)} does the job. +100`;
    soundWinTrick(2);
    if (!state.save.puzzlesSolved.includes(p.index)) state.save.puzzlesSolved.push(p.index);
    achievement(19);
    if (state.save.puzzlesSolved.length >= 8) achievement(20);
    if (state.save.puzzlesSolved.length >= 16) achievement(33);
    if (state.save.puzzlesSolved.length >= 24) achievement(34);
    if (unlockAlbumCard(state.save, card.id)) collectionAchievements();
    save();
  } else {
    p.feedback = `${cardName(card)} does not do the job. Read the goal again and choose another cloth.`;
    soundLoseTrick();
    p.chosen = null;
  }
  announce(p.feedback);
}

// ---------- input ----------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - state.view.ox) / state.view.scale,
    y: (event.clientY - rect.top - state.view.oy) / state.view.scale,
  };
}

export function startDraft(seed) {
  state.rng = makeRng(seed ?? Math.floor(Math.random() * 2147483647));
  state.draft = {
    offers: draftOffers(state.rng),
    trump: Math.floor(state.rng() * 4),
    seed: seed ?? Math.floor(Math.random() * 2147483647),
  };
  state.screen = "draft";
  announce("Motif Draft: pick one of three court cards.");
}

export function startTour() {
  state.tourGate = {
    stage: 0, rivals: TOUR_RIVALS, playerHeart: 28, heal: TOUR_HEAL,
    score: 0,
    message: "Three rivals, one heart. Win, patch up, and keep walking.",
  };
  state.screen = "tourgate";
}

function handleButton(button) {
  const id = button.id;
  soundButton();
  if (id === "mode-campaign") state.screen = "campaign";
  else if (id === "mode-duel") state.tierPick = true;
  else if (id === "mode-daily") startMatch({ mode: "daily" });
  else if (id === "mode-puzzle") startPuzzle(0);
  else if (id === "mode-tour") startTour();
  else if (id === "mode-draft") startDraft();
  else if (id === "draft-pick") {
    const card = state.draft.offers[button.data];
    startMatch({ mode: "draft", draftCard: card, trump: state.draft.trump, seed: state.draft.seed });
  } else if (id === "tour-continue") {
    const gate = state.tourGate;
    startMatch({ mode: "tour", tourStage: gate.stage, carryHeart: gate.playerHeart, carryScore: gate.score });
  }
  else if (id === "album") state.screen = "album";
  else if (id === "help") state.showHelp = true;
  else if (id === "close-help") state.showHelp = false;
  else if (id === "back") { state.screen = "title"; state.tierPick = false; }
  else if (id === "campaign") state.screen = "campaign";
  else if (id === "atelier") state.selectedAtelier = button.data;
  else if (id === "start-campaign") {
    if (state.selectedAtelier <= state.save.cleared)
      startMatch({ mode: "campaign", atelier: state.selectedAtelier });
  } else if (id.startsWith("tier-")) startMatch({ mode: "duel", tier: Number(id.slice(5)) });
  else if (id === "card") playPlayerCard(button.data);
  else if (id === "puzzle-card") playPuzzleCard(button.data);
  else if (id === "puzzle-next") startPuzzle((state.puzzle.index + 1) % 24);
  else if (id === "hint") {
    const hint = hintForPlayer(state.match);
    if (hint) {
      state.match.hintCard = hint.card;
      state.match.message = hint.text + ".";
      announce(state.match.message);
    }
  } else if (id === "undo") undoLastPlay();
  else if (id === "sound") {
    state.save.muted = !state.save.muted;
    setMuted(state.save.muted);
    save();
  } else if (id === "rematch") {
    const m = state.match;
    if (m.mode === "tour") startTour();
    else if (m.mode === "draft") startDraft();
    else startMatch({ mode: m.mode, atelier: m.atelier >= 0 ? m.atelier : undefined, tier: m.tier });
  }
}

canvas.addEventListener("pointermove", (event) => {
  state.mouse = toGameCoords(event);
});
canvas.addEventListener("pointerdown", (event) => {
  state.mouse = toGameCoords(event);
  const { x, y } = state.mouse;
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      handleButton(b);
      return;
    }
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") {
    state.save.muted = !state.save.muted;
    setMuted(state.save.muted);
    save();
    return;
  }
  if (key === "escape") {
    if (state.showHelp) state.showHelp = false;
    else if (state.tierPick) state.tierPick = false;
    else state.screen = "title";
    return;
  }
  if (state.screen === "duel" && state.match) {
    if (key >= "1" && key <= "7") playPlayerCard(Number(key) - 1);
    else if (key === "h") handleButton({ id: "hint" });
    else if (key === "u") undoLastPlay();
    else if (key === "arrowright") state.match.selected = Math.min(state.match.playerHand.length - 1, state.match.selected + 1);
    else if (key === "arrowleft") state.match.selected = Math.max(0, state.match.selected - 1);
    else if (key === "enter") playPlayerCard(state.match.selected);
  } else if (state.screen === "puzzle" && key >= "1" && key <= "5") {
    playPuzzleCard(Number(key) - 1);
  }
});

// ---------- loop ----------

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  state.view = {
    scale,
    ox: (window.innerWidth - W * scale) / 2,
    oy: (window.innerHeight - H * scale) / 2,
    cssScale: dpr,
  };
}
window.addEventListener("resize", resize);
resize();

function update(dt) {
  state.t += dt;
  const m = state.match;
  if (state.screen !== "duel" || !m) return;
  m.animT = Math.min(1, m.animT + dt * 2.2);
  if (m.timer > 0) {
    m.timer -= dt;
    if (m.timer <= 0) {
      if (m.turn === "rival-think" || m.turn === "rival-lead") playRivalCard();
      else if (m.turn === "resolving") resolveTrick();
      else if (m.turn === "resolved") nextTrick();
    }
  }
}

function drawTierPick() {
  ctx.fillStyle = "rgba(10,6,16,0.78)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 150, 600, 420, "rgba(28,18,42,0.97)");
  text(ctx, "CHOOSE YOUR RIVAL", 640, 205, 32, GOLD, "center", 900);
  const tiers = [
    [1, "Apprentice", "loose cloth · heart 24"],
    [2, "Artisan", "wins cheap · heart 28"],
    [3, "Master", "baits & counters · heart 32"],
  ];
  tiers.forEach(([tier, name, sub], i) => {
    drawGlyph(ctx, tier, 430, 292 + i * 82, 22, SUITS[tier].color);
    drawButton(ctx, state, "tier-" + tier, 470, 256 + i * 82, 400, 68,
      `${name} AI`, { sub, primary: tier === 2, size: 23 });
  });
  drawButton(ctx, state, "back", 540, 512, 200, 48, "← Back", { size: 17 });
}

function draw() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#160f1e";
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.translate(state.view.ox, state.view.oy);
  ctx.scale(state.view.scale, state.view.scale);
  state.buttons = [];
  drawCloth(ctx, state.t, state.screen === "duel");
  if (state.screen === "title") drawTitle(ctx, state);
  else if (state.screen === "campaign") drawCampaign(ctx, state);
  else if (state.screen === "album") drawAlbum(ctx, state);
  else if (state.screen === "duel") drawDuel(ctx, state);
  else if (state.screen === "puzzle") drawPuzzle(ctx, state);
  else if (state.screen === "end") drawEnd(ctx, state);
  else if (state.screen === "draft") drawDraft(ctx, state);
  else if (state.screen === "tourgate") drawTourGate(ctx, state);
  if (state.tierPick) drawTierPick();
  if (state.showHelp) drawHelp(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot staging, then the loop. Normal play starts at the title.
const shot = shotNameFromUrl();
if (shot) stageShot(state, shot, { startMatch });
requestAnimationFrame(frame);

// Exposed for the maker's own play-tests in a headless browser.
window.__arunika = { state, startMatch, startPuzzle, startDraft, startTour, playPlayerCard, playPuzzleCard, handleButton };
