import {Tile} from './tile.model';
import type { BetDirection } from './game-state.model';
import { HandResult } from '../evaluator/hand.evaluator';

export interface Hand {
  id: string;
  tiles: Tile[];
  guess?: BetDirection;
  result?: HandResult;
  // total: number;
 
}
