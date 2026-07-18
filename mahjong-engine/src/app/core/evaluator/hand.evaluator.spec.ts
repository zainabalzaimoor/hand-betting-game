import { evaluateHand, HandResult, getHandTotal } from './hand.evaluator';
import { Hand } from '../models/hand.model';
import { TileCategory } from '../models/tile.model';

const lowHand: Hand = { id: 'a', tiles: [{ id: '1', category: TileCategory.Number, value: 5 }] };
const highHand: Hand = { id: 'b', tiles: [{ id: '2', category: TileCategory.Number, value: 9 }] };

describe('hand.evaluator', () => {
  it('wins when guessing higher and the total rises', () => {
    expect(evaluateHand(lowHand, highHand, 'higher')).toBe(HandResult.WIN);
  });

  it('loses when guessing lower and the total rises', () => {
    expect(evaluateHand(lowHand, highHand, 'lower')).toBe(HandResult.LOSE);
  });

  it('wins when guessing lower and the total falls', () => {
    expect(evaluateHand(highHand, lowHand, 'lower')).toBe(HandResult.WIN);
  });

  it('loses when guessing higher and the total falls', () => {
    expect(evaluateHand(highHand, lowHand, 'higher')).toBe(HandResult.LOSE);
  });

  it('treats a tie as a loss regardless of guess', () => {
    expect(evaluateHand(lowHand, lowHand, 'higher')).toBe(HandResult.LOSE);
    expect(evaluateHand(lowHand, lowHand, 'lower')).toBe(HandResult.LOSE);
  });

  it('sums tile values correctly', () => {
    const hand: Hand = {
      id: 'h',
      tiles: [
        { id: '1', category: TileCategory.Number, value: 3 },
        { id: '2', category: TileCategory.Dragon, value: 5 },
      ],
    };
    expect(getHandTotal(hand)).toBe(8);
  });
});