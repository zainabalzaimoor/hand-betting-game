import { Injectable, signal, computed } from '@angular/core';
import { GameState, BetDirection } from '../models/game-state.model';
import { initGame, placeBet as resolveBet } from '../engine/game-engine';

/**
 * The only place in the app that touches game.engine.ts directly.
 * Components never call the engine — they read signals from here and
 * call placeBet()/startNewGame(). This keeps the UI layer dumb and the
 * engine layer swappable/testable in isolation.
 */
@Injectable({ providedIn: 'root' })
export class GameStateService {
  private readonly _state = signal<GameState | null>(null);

  /** Raw state, read-only from outside this service. */
  readonly state = this._state.asReadonly();

  // Convenience signals — components bind to these directly instead of
  // reaching into `state()` and risking a null-check everywhere.
  readonly currentHand = computed(() => this._state()?.hand ?? null);
  readonly history = computed(() => this._state()?.history ?? []);
  readonly score = computed(() => this._state()?.score ?? 0);
  readonly isGameOver = computed(() => this._state()?.isGameOver ?? false);
  readonly drawPileCount = computed(() => this._state()?.drawPile.length ?? 0);
  readonly discardPileCount = computed(() => this._state()?.discardPile.length ?? 0);
  readonly hasActiveGame = computed(() => this._state() !== null);

  startNewGame(): void {
    this._state.set(initGame());
  }

  placeBet(guess: BetDirection): void {
    const current = this._state();
    if (!current || current.isGameOver) return; // ignore bets after game over / before start
    this._state.set(resolveBet(current, guess));
  }

  /** Called when the player exits back to the landing page mid-game. */
  clearGame(): void {
    this._state.set(null);
  }
}