import { gameOverRules } from './game-over-rules';
import { GameState } from '../models/game-state.model';
import { TileCategory } from '../models/tile.model';

function baseState(overrides: Partial<GameState> = {}): GameState {
  return {
    hand: { id: 'h', tiles: [] },
    history: [],
    drawPile: [],
    discardPile: [],
    reshuffleCount: 0,
    score: 0,
    isGameOver: false,
    ...overrides,
  };
}

describe('game-over-rules', () => {
  it('triggers when a tile value reaches 10', () => {
    const state = baseState({
      hand: { id: 'h', tiles: [{ id: 't', category: TileCategory.Dragon, value: 10 }] },
    });
    expect(gameOverRules.some((rule) => rule(state))).toBe(true);
  });

  it('triggers when a tile value reaches 0', () => {
    const state = baseState({
      hand: { id: 'h', tiles: [{ id: 't', category: TileCategory.Wind, value: 0 }] },
    });
    expect(gameOverRules.some((rule) => rule(state))).toBe(true);
  });

  it('does not trigger for tile values strictly between 0 and 10', () => {
    const state = baseState({
      hand: { id: 'h', tiles: [{ id: 't', category: TileCategory.Dragon, value: 5 }] },
    });
    expect(gameOverRules.some((rule) => rule(state))).toBe(false);
  });

  it('triggers on the 3rd reshuffle', () => {
    const state = baseState({ reshuffleCount: 3 });
    expect(gameOverRules.some((rule) => rule(state))).toBe(true);
  });

  it('does not trigger before the 3rd reshuffle', () => {
    const state = baseState({ reshuffleCount: 2 });
    expect(gameOverRules.some((rule) => rule(state))).toBe(false);
  });
});