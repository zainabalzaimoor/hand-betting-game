import { initGame, placeBet, HAND_SIZE } from './game-engine';

describe('game.engine', () => {
  it('deals a full hand on init', () => {
    const state = initGame();
    expect(state.hand.tiles.length).toBe(HAND_SIZE);
    expect(state.isGameOver).toBe(false);
    expect(state.score).toBe(0);
  });

  it('always deals HAND_SIZE tiles after a bet, and never loses tiles overall', () => {
    let state = initGame();
    const totalAtStart = state.hand.tiles.length + state.drawPile.length + state.discardPile.length;

    for (let i = 0; i < 50 && !state.isGameOver; i++) {
      state = placeBet(state, Math.random() > 0.5 ? 'higher' : 'lower');
      const totalNow = state.hand.tiles.length + state.drawPile.length + state.discardPile.length;

      expect(state.hand.tiles.length).toBe(HAND_SIZE);
      // total only ever grows (a reshuffle injects a fresh deck), never shrinks
      expect(totalNow).toBeGreaterThanOrEqual(totalAtStart);
    }
  });

  it('never un-sets isGameOver once true', () => {
    let state = initGame();
    let sawGameOver = false;

    for (let i = 0; i < 100; i++) {
      state = placeBet(state, Math.random() > 0.5 ? 'higher' : 'lower');
      if (sawGameOver) {
        expect(state.isGameOver).toBe(true);
      }
      if (state.isGameOver) sawGameOver = true;
    }
  });

  it('ignores further bets once the game is over', () => {
    let state = initGame();
    for (let i = 0; i < 200 && !state.isGameOver; i++) {
      state = placeBet(state, 'higher');
    }
    expect(state.isGameOver).toBe(true);
    const frozenState = state;
    const afterExtraBet = placeBet(state, 'lower');
    expect(afterExtraBet).toBe(frozenState); // same reference — bet was a no-op
  });

  it('records every hand in history, growing by one per round', () => {
    let state = initGame();
    expect(state.history.length).toBe(1);
    state = placeBet(state, 'higher');
    expect(state.history.length).toBe(2);
  });
});