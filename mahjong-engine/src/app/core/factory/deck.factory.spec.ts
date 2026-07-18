import { createDeck, shuffleDeck } from './deck.factory';

describe('deck.factory', () => {
  it('produces tiles with unique IDs', () => {
    const deck = createDeck();
    const ids = new Set(deck.map((t) => t.id));
    expect(ids.size).toBe(deck.length);
  });

  it('produces a deck with 34 tiles (27 number + 3 dragon + 4 wind, single copy)', () => {
    expect(createDeck().length).toBe(34);
  });

  it('shuffle preserves every tile without adding or removing any', () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck);
    expect(shuffled.length).toBe(deck.length);
    expect(new Set(shuffled.map((t) => t.id))).toEqual(new Set(deck.map((t) => t.id)));
  });

  it('shuffle does not mutate the original array', () => {
    const deck = createDeck();
    const originalFirstId = deck[0].id;
    shuffleDeck(deck);
    expect(deck[0].id).toBe(originalFirstId);
  });
});