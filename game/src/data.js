// ARUNIKA data: the four batik motifs, the 96-card collection,
// twelve campaign ateliers, twenty-four achievements and hand puzzles.

export const SUITS = [
  {
    id: "mendung", name: "Mega Mendung", short: "Mendung", glyph: "wave",
    color: "#2f7fd0", deep: "#123c6e", pale: "#bfe2ff", ink: "#0d2c52",
    power: "Flow", powerText: "+2 strength when following the lead motif",
    city: "Cirebon",
  },
  {
    id: "parang", name: "Parang", short: "Parang", glyph: "blade",
    color: "#d64533", deep: "#6e1a12", pale: "#ffd3c2", ink: "#571208",
    power: "Slash", powerText: "Rank 9+ cuts through trump",
    city: "Solo",
  },
  {
    id: "kawung", name: "Kawung", short: "Kawung", glyph: "petal",
    color: "#1f9d74", deep: "#0b4d38", pale: "#c2f2dd", ink: "#06382a",
    power: "Ward", powerText: "Losing a trick gains 2 ink and heals 1",
    city: "Yogyakarta",
  },
  {
    id: "truntum", name: "Truntum", short: "Truntum", glyph: "star",
    color: "#8b4fd8", deep: "#3d1a6e", pale: "#e6d2ff", ink: "#2c1152",
    power: "Starlight", powerText: "Winning scores +4 and feeds the combo",
    city: "Surakarta",
  },
];

export const RANK_NAMES = {
  1: "Seed", 2: "Thread", 3: "Wax", 4: "Dye", 5: "Cloth", 6: "Pattern",
  7: "Border", 8: "Masterwork", 9: "Grand Motif", 10: "Senopati",
  11: "Ratu", 12: "Raja",
};

export const FINISHES = ["Indigo", "Gold Foil"];

// The full collection: 4 motifs x 12 ranks x 2 finishes = 96 cards.
export function collectionCards() {
  const cards = [];
  for (let finish = 0; finish < 2; finish++)
    for (let suit = 0; suit < 4; suit++)
      for (let rank = 1; rank <= 12; rank++)
        cards.push({ suit, rank, foil: finish === 1, id: finish * 48 + suit * 12 + rank - 1 });
  return cards;
}

export function cardName(card) {
  return `${RANK_NAMES[card.rank]} of ${SUITS[card.suit].name}`;
}

export function courtCost(card) {
  return card.rank >= 10 ? card.rank - 9 : 0;
}

// Twelve ateliers. Each rival locks a trump motif, brings a heart total,
// an AI tier and one house rule the player can read before the duel.
export const ATELIERS = [
  { name: "Dawn Dye House", rival: "Sari the Apprentice", city: "Pekalongan", trump: 0, heart: 20, tier: 1, rule: "A gentle first table. You lead every odd trick.", hue: "#2f7fd0" },
  { name: "Indigo Vat Court", rival: "Bimo of the Vats", city: "Cirebon", trump: 0, heart: 22, tier: 1, rule: "Mega Mendung is trump. Flow runs strong here.", hue: "#2f7fd0" },
  { name: "Parang Blade Hall", rival: "Raka the Cutter", city: "Solo", trump: 1, heart: 22, tier: 2, rule: "Parang is trump, and high Parang cuts everything.", hue: "#d64533" },
  { name: "Kawung Garden", rival: "Dewi of Four Petals", city: "Yogyakarta", trump: 2, heart: 24, tier: 2, rule: "Kawung is trump. Wards heal Dewi twice as fast.", hue: "#1f9d74" },
  { name: "Truntum Star Loft", rival: "Lintang the Weaver", city: "Surakarta", trump: 3, heart: 24, tier: 2, rule: "Truntum is trump. Starlight combos score double.", hue: "#8b4fd8" },
  { name: "Sogan Brown Works", rival: "Pak Wiryo", city: "Lasem", trump: 1, heart: 26, tier: 2, rule: "The rival starts with 5 ink and courts early.", hue: "#b06a2c" },
  { name: "Coastal Cloth Market", rival: "Nyai Segara", city: "Tuban", trump: 0, heart: 26, tier: 3, rule: "A master reader: she counters your scouted card.", hue: "#2f7fd0" },
  { name: "Mountain Wax Shrine", rival: "Ki Gunung", city: "Dieng", trump: 2, heart: 28, tier: 3, rule: "You start with 2 less heart under mountain cold.", hue: "#1f9d74" },
  { name: "Crimson Dye Fortress", rival: "General Parang", city: "Banyumas", trump: 1, heart: 28, tier: 3, rule: "Every trick the General wins deals +1 damage.", hue: "#d64533" },
  { name: "Violet Night Atelier", rival: "Rara Wengi", city: "Magelang", trump: 3, heart: 30, tier: 3, rule: "Combos are everything: streaks deal double.", hue: "#8b4fd8" },
  { name: "The Golden Canting", rival: "Master Canting", city: "Kudus", trump: 2, heart: 32, tier: 3, rule: "The Master scouts two of your cards each trick.", hue: "#c9962e" },
  { name: "Arunika Dawn Palace", rival: "The First Artisan", city: "Arunika", trump: 3, heart: 34, tier: 3, rule: "Trump shifts to the winning motif after each trick.", hue: "#e0a83c" },
];

export const ACHIEVEMENTS = [
  ["First Trick", "Win your first trick"],
  ["First Duel", "Win a duel"],
  ["Atelier Opener", "Clear atelier 1"],
  ["Half the Road", "Clear 6 ateliers"],
  ["Dawn Palace", "Clear all 12 ateliers"],
  ["Flow State", "Win a trick with Mendung Flow"],
  ["Trump Cutter", "Cut trump with a high Parang"],
  ["Warded", "Gain ink from a Kawung Ward"],
  ["Starlight", "Score with Truntum Starlight"],
  ["Combo x3", "Win 3 tricks in a row"],
  ["Combo x5", "Win 5 tricks in a row"],
  ["Clean Sweep", "Win 8+ tricks in one duel"],
  ["Raja's Gambit", "Win a trick with a Raja (12)"],
  ["Seed Wins", "Win a trick with a Seed (1)"],
  ["Court Keeper", "Play all three court cards in a duel"],
  ["Ink Rich", "Hold 8 ink at once"],
  ["Comeback", "Win after falling to 5 heart or less"],
  ["Untouched", "Win a duel at full heart"],
  ["Daily Motif", "Finish a Daily Motif duel"],
  ["Puzzle Hand", "Solve a hand puzzle"],
  ["Puzzle Master", "Solve 8 hand puzzles"],
  ["Collector 24", "Collect 24 album cards"],
  ["Collector 64", "Collect 64 album cards"],
  ["Full Album", "Collect all 96 album cards"],
];

export const MODES = [
  { id: "campaign", name: "Campaign", sub: "12 ateliers" },
  { id: "duel", name: "Duel AI", sub: "3 rival tiers" },
  { id: "daily", name: "Daily Motif", sub: "today's trump" },
  { id: "puzzle", name: "Puzzle Hand", sub: "12 puzzles" },
];

export const TIER_NAMES = ["", "Apprentice", "Artisan", "Master"];

// Twelve hand puzzles. Each shows a lead card and trump; the goal text
// names the exact job, and rules.js judges the chosen card.
export const PUZZLES = [
  { goal: "win-cheap", text: "Win the trick with the cheapest card that can" },
  { goal: "win-notrump", text: "Win without spending trump" },
  { goal: "lose-ward", text: "Lose the trick, but trigger a Kawung Ward" },
  { goal: "cut-trump", text: "Cut the trump lead with Parang Slash" },
  { goal: "win-cheap", text: "Win the trick with the cheapest card that can" },
  { goal: "starlight", text: "Win with Truntum Starlight for bonus score" },
  { goal: "win-notrump", text: "Win without spending trump" },
  { goal: "lose-ward", text: "Lose the trick, but trigger a Kawung Ward" },
  { goal: "cut-trump", text: "Cut the trump lead with Parang Slash" },
  { goal: "win-cheap", text: "Win the trick with the cheapest card that can" },
  { goal: "starlight", text: "Win with Truntum Starlight for bonus score" },
  { goal: "win-notrump", text: "Win without spending trump" },
];
