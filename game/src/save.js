// ARUNIKA persistence: campaign progress, the 96-card album,
// achievements, lifetime statistics and recent match history.

const KEY = "arunika-batik-atelier-v1";

export function freshSave() {
  return {
    cleared: 0, // ateliers cleared, in order
    album: [], // collected card ids, 0..95
    achievements: [], // indexes into ACHIEVEMENTS
    puzzlesSolved: [],
    dailyDone: "",
    stats: { duels: 0, wins: 0, tricksWon: 0, tricksPlayed: 0, bestCombo: 0, bestScore: 0 },
    history: [], // {label, result, score, when}
    muted: false,
    seenTutorial: false,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const data = JSON.parse(raw);
    const base = freshSave();
    return { ...base, ...data, stats: { ...base.stats, ...(data.stats || {}) } };
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private browsing may refuse storage; the duel still plays.
  }
}

export function unlockAlbumCard(save, cardId) {
  if (!save.album.includes(cardId)) {
    save.album.push(cardId);
    return true;
  }
  return false;
}

export function grantAchievement(save, index) {
  if (index >= 0 && !save.achievements.includes(index)) {
    save.achievements.push(index);
    return true;
  }
  return false;
}

export function recordMatch(save, label, won, score) {
  save.stats.duels += 1;
  if (won) save.stats.wins += 1;
  save.stats.bestScore = Math.max(save.stats.bestScore, score);
  save.history.unshift({
    label,
    result: won ? "VICTORY" : "DEFEAT",
    score,
    when: new Date().toISOString().slice(0, 10),
  });
  save.history = save.history.slice(0, 8);
}
