[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Dantee92/arunika-batik-card-atelier/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Dantee92/arunika-batik-card-atelier/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# ARUNIKA — Batik Card Atelier

A deckbuilding trick-taking duel against rival batik artisans, built for
the make.fun bounty
[best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000).
Arunika is the light of dawn: you are Widya, the Dawn Artisan, travelling
from dye house to dye house with a deck of wax, indigo and gold.

**18 campaign ateliers · 144 collectible cards · 6 modes · 36 achievements · 24 puzzles**

## The four motifs

Every card belongs to one batik motif, told apart by colour *and* shape,
and each motif bends the trick-taking rules in its own way:

- **Mega Mendung** (blue waves, Cirebon) — *Flow*: +2 strength when
  following the lead motif.
- **Parang** (crimson blade, Solo) — *Slash*: rank 9+ cuts through trump.
- **Kawung** (green petals, Yogyakarta) — *Ward*: losing a trick gains
  2 ink and heals 1 heart.
- **Truntum** (violet star, Surakarta) — *Starlight*: winning scores +4
  and feeds your combo streak.

Cards run 1 (Seed) to 12 (Raja). Court cards — Senopati 10, Ratu 11,
Raja 12 — cost ink to play, so a court in hand is a decision, not a
free win.

## How a duel works

Ten tricks. The leader plays a card; you must follow the lead motif if
you hold it. Trump beats the lead motif, off-motif cloth cannot win —
unless a high Parang slashes through. Winning a trick deals heart
damage and builds a combo streak; empty the rival atelier's heart, or
lead on heart after the tenth trick, to take the duel.

One rival card is always **scouted** face-up, and the rival's intent
line is computed from its real hand ("guards 3 Truntum trump cards",
"no trump left — press now!"), so every hand is a decision you can
read and counter. You also get a hint button, two undos per duel, and
a 3-step tutorial.

## Six modes

- **Campaign** — 18 ateliers from Pekalongan past the Arunika Dawn
  Palace to the Second Dawn (Klaten, Jepara, Banyuwangi, Wonosobo,
  Salatiga…), each with its own rival, locked trump, heart total,
  AI tier and house rule (double Starlight, shifting trump, streaks
  dealing double damage…).
- **Grand Tour** — a three-rival gauntlet (Apprentice → Artisan →
  Master) where your heart carries between duels, patched +6 per win.
- **Motif Draft** — pick 1 of 3 court cards from three motifs to
  weave into your opening hand, trump already face-up on the table.
- **Duel AI** — three rival tiers: Apprentice (loose cloth), Artisan
  (wins as cheaply as possible), Master (baits with low leads, protects
  trump courts, counters your scouted card).
- **Daily Motif** — today's seeded deck and trump, same for everyone.
- **Puzzle Hand** — 24 exact-job puzzles: win cheapest, win without
  trump, lose but trigger a Ward, cut trump with Slash, win with
  Starlight.

Winning tricks dyes cards into your **album**: 4 motifs × 12 ranks ×
3 finishes (Indigo, Gold Foil, and Sogan Night for combo-x5 or Raja
wins) = **144 cards**, beside **36 achievements**, 12 weekly quests,
a 10-step artisan title ladder, lifetime statistics and recent
match history. Progress
saves in `localStorage`; sound is synthesized gamelan-like plucks
(WebAudio, mutable), and the whole game is static files with no build
step and no network requests.

## Controls

- Mouse / touch — tap a glowing card to play it, tap buttons
- Keys 1–7 — play that card · ←/→ + Enter — select and play
- H — hint · U — undo · M — mute · Esc — menu

## Run it

Serve this directory with any static HTTP server and open
`game/index.html`, or run the kit's `node serve.ts`. The entry program
is `main.ts`, which copies `game/` and `screenshots/` to `/output` and
writes the judge dossier with `vendor/makefun-game.ts`.

## Source layout

- `game/src/data.js` — motifs, base collection, first 12 ateliers,
  achievements, puzzles
- `game/src/expansion.js` — V2: 6 more ateliers (18), Sogan Night
  finish (144 cards), Grand Tour rivals, draft pool, 12 more
  puzzles/achievements, weekly quests, title ladder
- `game/src/draft.js` — Motif Draft pick screen and Grand Tour gate
- `game/src/rules.js` — seeded decks, legal plays, trick strength,
  motif powers, scoring, puzzle judging
- `game/src/ai.js` — three rival tiers, readable intent, player hint
- `game/src/art.js` — batik cloth, motif glyphs, legible cards, panels
- `game/src/screens.js` — title, campaign map, album, duel table,
  puzzles, victory/defeat endings
- `game/src/main.js` — boot, match and puzzle flow, input, render loop
- `game/src/save.js` — campaign/album/achievement persistence
- `game/src/audio.js` — synthesized plucks, no audio files
- `game/src/shots.js` — screenshot staging states
