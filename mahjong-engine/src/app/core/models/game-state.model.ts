import {Tile} from './tile.model';
import {Hand} from '../models/hand.model';

export type BetDirection = 'higher' | 'lower';

export interface GameState {
    hand: Hand;
    history: Hand[];
    drawPile: Tile[];
    discardPile: Tile[];
    reshuffleCount: number;
    score: number; // added — needed to track score across rounds for the summary screen
    isGameOver: boolean;
}