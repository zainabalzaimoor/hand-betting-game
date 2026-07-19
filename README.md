# Mahjong Hi-Lo

A browser-based Hi-Lo card game reskinned with Mahjong tiles. Guess whether the
next hand's total will be higher or lower than the current one. Dragons and
winds in a winning hand grow stronger; in a losing hand, they weaken. Push one
too far, and the table closes.

---

## Setup & Running

**Prerequisites:** Node.js (LTS), Angular CLI (`npm install -g @angular/cli`)

```bash
git clone <this-repo-url>
cd <repo-folder>
npm install
ng serve
```

Open `http://localhost:4200`.

**Running tests:**

```bash
ng test
```

The engine layer (models, factory, evaluator, strategies, rules, orchestrator)
has full unit test coverage and runs independently of Angular — see
[Testing](#testing) below.

---

## Architecture

The codebase is split into two halves that don't know about each other:

```
core/                          ← plain TypeScript, zero Angular imports
├── models/                    (Tile, Hand, GameState)
├── factory/                   (deck creation, shuffling)
├── evaluator/                 (hand totals, win/lose comparison)
├── strategies/                (tile value scaling — extension seam #1)
├── rules/                     (game-over conditions — extension seam #2)
├── engine/                    (pure orchestrator: initGame, placeBet)
├── state/                     (Angular signal-based service wrapping the engine)
└── persistence/                (localStorage-backed score repository)

features/                      ← Angular components, presentation only
├── landing/                   (entry point, top-5 leaderboard)
├── game-board/                (main gameplay screen)
└── game-over/                 (final score screen)
```

**Why split this way:** everything under `core/` is plain TypeScript with no
`@Component`, no DI, no Angular imports at all — it can be (and is) unit
tested in complete isolation. Angular only enters at the `state/` and
`features/` layers. Components never touch the engine directly; they read
signals from `GameStateService` and call `placeBet()` / `startNewGame()`. If
this project were ever ported off Angular, only `state/` and `features/`
would need rewriting — the actual game logic wouldn't change at all.

### Data flow

1. A component calls `gameStateService.placeBet('higher' | 'lower')`.
2. The service calls the pure `placeBet(state, guess)` function in
   `game.engine.ts`, which:
   - moves the current hand to the discard pile
   - reshuffles the draw pile if it can't deal a full hand
   - deals a new hand
   - evaluates the guess against the previous hand's total
   - applies the value-scaling strategy to every honor tile in the new hand
   - checks all game-over rules
   - returns a brand-new, fully immutable `GameState`
3. The service pushes that new state into its signal.
4. Components re-render automatically, since they're bound to the service's
   signals.

Nothing in this loop mutates state in place — every engine function takes a
state in and returns a new one out. That's what makes it safe to unit test
and easy to reason about when extending.

### The two extension seams

The assessment brief specifically called out that this app needs to support
live feature additions during the on-site interview. Two places in the code
are built so that a new feature is an *addition*, not a rewrite:

**1. Tile value scaling (`strategies/value-strategies.ts`)**
A `Record<TileCategory, ValueStrategy>` map, not an if/else chain. Adding a
new tile category, or changing how an existing one scales, means adding or
editing one map entry — the orchestrator in `game.engine.ts` never changes.

**2. Game-over conditions (`rules/game-over-rules.ts`)**
An array of `(state) => boolean` rule functions, evaluated with `.some(...)`.
Adding a new end condition (e.g. "lose after 3 wrong guesses in a row") means
pushing one new function into the array — again, nothing else changes.

---

## Documented design decisions

The brief was intentionally ambiguous in places. Rather than guess silently,
here's what was decided and why, so these can be defended directly if asked:

- **Tie hands count as a loss.** A guess of "higher" or "lower" is neither
  correct nor incorrect when the total doesn't change, so a tie resolves as
  a loss for the player.
- **Scoring:** a correct guess adds the resolved hand's total to the score; a
  wrong guess adds nothing. The brief didn't specify a scoring formula, so
  this was chosen because it ties reward directly to how much was risked.
- **Deck/pile mechanics are fully automatic.** The player never selects
  individual tiles. Each round, the entire current hand moves to the discard
  pile and an entirely new hand is dealt from the draw pile — "draw pile" and
  "discard pile" are the mechanical plumbing behind that, not a player choice.
- **Reshuffle counts as one "exhaustion" event.** When the draw pile can't
  deal a full hand, a fresh deck is combined with the current discard pile,
  shuffled, and becomes the new draw pile. This is tracked as one increment
  of a counter; the third occurrence ends the game (a separate condition from
  "you lost").
- **The deck contains a single copy of each tile type** (34 tiles: 27 number
  + 3 dragon + 4 wind), configurable via `COPIES_PER_TYPE` in
  `deck.factory.ts`. This was a deliberate choice: with only one copy of each
  honor tile in existence, there's no ambiguity about whether different
  physical copies of "Red Dragon" could hold different values — there's only
  ever one. Increasing this constant is safe (tile IDs include a copy index
  to avoid collisions), but would reopen that question if changed.
- **Honor tile values are stored per physical tile instance**, not per tile
  type. This was chosen for simplicity given the single-copy deck above; it
  means the value-adjustment logic lives directly on the tile object rather
  than in a separate lookup table.

---

## Testing

The engine is tested independently of any UI, using Vitest (`ng test`):

| File | Covers |
|---|---|
| `hand.evaluator.spec.ts` | Guess-direction comparison logic, hand totals, tie handling |
| `value-strategies.spec.ts` | Extension seam #1 — honor tile scaling, number tiles unaffected |
| `game-over-rules.spec.ts` | Extension seam #2 — both game-over conditions independently |
| `deck.factory.spec.ts` | Tile ID uniqueness, deck size, shuffle correctness |
| `game.engine.spec.ts` | Full-game invariants: tile conservation, hand size, game-over is one-way |

26 tests, all passing.

---

## Known limitations

- **Score persistence is per-browser.** Top-5 scores are stored in
  `localStorage`, not a real backend, so they don't sync across devices or
  browsers. A production version would swap `ScoreRepositoryService`'s
  implementation for a real API call — nothing else in the app would need to
  change, since components only depend on its interface.
- **Game length is intentionally short** given the single-copy deck (~8
  rounds before the first reshuffle, ~24-26 rounds total before rule #2 can
  force a game over). Easily adjusted via `COPIES_PER_TYPE`.

---

## AI usage disclosure

This project was built with Claude (Anthropic) as a design/review collaborator
throughout, in roughly this division of labor:

- **Handwritten:** the initial models, deck factory, hand evaluator, value
  strategies, and game-over rules were written independently, based on my own
  reading of the brief.
- **AI-assisted:** I used Claude to pressure-test my understanding of the
  ambiguous game mechanics (draw/discard pile behavior, what "winning"
  means without an opponent, the reshuffle-counter rule), to review my code
  for bugs (it caught a real bug where the hand evaluator never received the
  player's guess), and to help design and write the orchestration layer
  (`game.engine.ts`), the Angular state service, and the UI components/
  styling, working from the architecture decisions we discussed together.
- **AI-assisted debugging:** two Angular-specific bugs — a component template
  filename mismatch, and a `trackBy` function losing its `this` binding —
  were diagnosed with Claude's help after providing console errors and a
  screenshot of the running app.
  
## Demo Video

Watch the application demo here:
https://drive.google.com/file/d/1wxJurgNhHpHtemDG_OWgSZHz_4rhbnwC/view?usp=sharing
