import { valueStrategies } from './value-strategies';
import { HandResult } from '../evaluator/hand.evaluator';
import { TileCategory } from '../models/tile.model';

describe('value-strategies', () => {
  it('increases a dragon value by 1 on a win', () => {
    const dragon = { id: 'd', category: TileCategory.Dragon, value: 5 };
    expect(valueStrategies[TileCategory.Dragon](dragon, HandResult.WIN).value).toBe(6);
  });

  it('decreases a dragon value by 1 on a loss', () => {
    const dragon = { id: 'd', category: TileCategory.Dragon, value: 5 };
    expect(valueStrategies[TileCategory.Dragon](dragon, HandResult.LOSE).value).toBe(4);
  });

  it('increases a wind value by 1 on a win', () => {
    const wind = { id: 'w', category: TileCategory.Wind, value: 5 };
    expect(valueStrategies[TileCategory.Wind](wind, HandResult.WIN).value).toBe(6);
  });

  it('never changes a number tile value', () => {
    const numberTile = { id: 'n', category: TileCategory.Number, value: 7 };
    expect(valueStrategies[TileCategory.Number](numberTile, HandResult.WIN).value).toBe(7);
    expect(valueStrategies[TileCategory.Number](numberTile, HandResult.LOSE).value).toBe(7);
  });
});