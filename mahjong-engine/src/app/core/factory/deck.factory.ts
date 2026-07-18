import {Tile, TileCategory, TileSuit} from '../models/tile.model';

/**
 * Number of physical copies of each tile type in the deck.
 * Currently 1 — deliberately avoids the "do multiple copies of the same
 * honor tile share a value?" ambiguity entirely, since only one instance
 * of each honor tile ever exists. Bump this if a longer game is wanted;
 * IDs are collision-safe either way (see copy index below).
 */
const COPIES_PER_TYPE = 1;

export function createDeck(): Tile[] {
    const deck: Tile[] = [];

    for (let value = 1; value <= 9; value++) {
        for (const suit of [TileSuit.Bamboo, TileSuit.Character, TileSuit.Dot]) {
            for (let copy = 0; copy < COPIES_PER_TYPE; copy++) {
                deck.push({
                    id: `number-${value}-${suit}-${copy}`,
                    category: TileCategory.Number,
                    suit,
                    value
                });
            }
        }
    }

    const dragons = ['red', 'green', 'white'];
    for (const dragon of dragons) {
        for (let copy = 0; copy < COPIES_PER_TYPE; copy++) {
            deck.push({
                id: `dragon-${dragon}-${copy}`,
                category: TileCategory.Dragon,
                value: 5
            });
        }
    }

    const winds = ['east', 'south', 'west', 'north'];
    for (const wind of winds) {
        for (let copy = 0; copy < COPIES_PER_TYPE; copy++) {
            deck.push({
                id: `wind-${wind}-${copy}`,
                category: TileCategory.Wind,
                value: 5
            });
        }
    }
    return deck;
}

export function shuffleDeck(deck: Tile[]): Tile[] {
    const shuffledDeck = [...deck];

    for (let i = shuffledDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledDeck[i], shuffledDeck[j]] = [shuffledDeck[j], shuffledDeck[i]];
    }
    return shuffledDeck;
}