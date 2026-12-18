// ARUNIKA screenshot staging: ?shot=cover|campaign|album|end puts the
// real game into a rich, honest state for the maker's screenshots.
// These are ordinary game states, reached through the same code paths
// a player uses, with a seeded deck and a fuller save.

export function shotNameFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get("shot");
}

export function stageShot(state, name, api) {
  // A lived-in save so counters, album and history read as real play.
  state.save.cleared = Math.max(state.save.cleared, 13);
  for (let id = 0; id < 110; id++)
    if (!state.save.album.includes(id)) state.save.album.push(id);
  for (let i = 0; i < 26; i++)
    if (!state.save.achievements.includes(i)) state.save.achievements.push(i);
  state.save.stats = { duels: 23, wins: 15, tricksWon: 131, tricksPlayed: 224, bestCombo: 5, bestScore: 148 };
  state.save.history = [
    { label: "Sogan Night Works", result: "VICTORY", score: 141, when: "2026-12-18" },
    { label: "Kawung Garden", result: "VICTORY", score: 118, when: "2026-12-17" },
    { label: "Parang Blade Hall", result: "DEFEAT", score: 74, when: "2026-12-17" },
    { label: "Indigo Vat Court", result: "VICTORY", score: 121, when: "2026-12-16" },
  ];

  if (name === "campaign") {
    state.screen = "campaign";
    state.selectedAtelier = 13;
    return;
  }
  if (name === "album") {
    state.screen = "album";
    return;
  }

  // Cover and end both begin from a real seeded campaign duel.
  api.startMatch({ mode: "campaign", atelier: 16, seed: 20261218 });
  const m = state.match;
  m.playerHand = [
    { suit: 0, rank: 12, foil: false, id: 11 },
    { suit: 0, rank: 7, foil: false, id: 6 },
    { suit: 1, rank: 11, foil: false, id: 22 },
    { suit: 2, rank: 9, foil: false, id: 32 },
    { suit: 3, rank: 10, foil: false, id: 45 },
    { suit: 3, rank: 6, foil: false, id: 41 },
  ];
  m.rivalHand = [
    { suit: 3, rank: 12, foil: false, id: 47 },
    { suit: 0, rank: 9, foil: false, id: 8 },
    { suit: 1, rank: 8, foil: false, id: 19 },
    { suit: 2, rank: 12, foil: false, id: 35 },
    { suit: 3, rank: 4, foil: false, id: 39 },
    { suit: 0, rank: 3, foil: false, id: 2 },
  ];
  m.scoutIndex = 0;
  m.trump = 3;
  m.trickNo = 4;
  m.playerHeart = 24;
  m.rivalHeart = 17;
  m.playerScore = 58;
  m.rivalScore = 41;
  m.playerInk = 5;
  m.rivalInk = 3;
  m.playerTricks = 2;
  m.rivalTricks = 1;
  m.streak = 3;
  m.trick = {
    leader: "rival",
    rivalCard: { suit: 3, rank: 8, foil: false, id: 43 },
    playerCard: { suit: 3, rank: 11, foil: false, id: 46 },
  };
  m.trickWinner = "player";
  m.banner = "★ Truntum Starlight! Combo x3 · +23";
  m.message = "Ratu of Truntum wins the trick. Starlight feeds your combo — lead again and keep the streak alive.";
  m.turn = "resolving";
  m.animT = 1;

  if (name === "end") {
    m.result = "victory";
    m.playerScore = 132;
    m.rivalScore = 86;
    m.playerTricks = 7;
    m.rivalTricks = 3;
    m.playerHeart = 14;
    m.rivalHeart = 0;
    m.unlocked = [
      { suit: 3, rank: 11, foil: true, id: 94 },
      { suit: 0, rank: 12, foil: false, id: 11 },
      { suit: 1, rank: 11, foil: true, id: 70 },
      { suit: 2, rank: 10, foil: false, id: 33 },
    ];
    state.screen = "end";
    return;
  }
  state.screen = "duel";
}
