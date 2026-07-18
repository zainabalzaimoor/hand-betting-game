import type {Hand} from '../models/hand.model';
import type { BetDirection } from '../models/game-state.model';

export enum HandResult{
    WIN = 'win',
    LOSE = 'lose'
}

export function getHandTotal(hand: Hand): number {
    return hand.tiles.reduce((total, tile) => total + tile.value, 0);
}
/**
 * FIX: the original version never received the player's guess, so it always
 * evaluated as if the player had bet "lower" — a player betting "higher" and
 * being right would incorrectly score as a loss. This now compares the guess
 * against the actual direction of change.
 *
 * Design decision (undocumented edge case in the brief): a tie satisfies
 * neither "higher" nor "lower", so it counts as a loss. Document this in
 * the README too.
 */
export function evaluateHand(currentHand: Hand, nextHand: Hand, guess: BetDirection): HandResult {
    const currentTotal = getHandTotal(currentHand);
    const nextTotal = getHandTotal(nextHand);
 
    if (nextTotal === currentTotal) {
        return HandResult.LOSE;
    }
 
    const wentHigher = nextTotal > currentTotal;
    const correct = guess === 'higher' ? wentHigher : !wentHigher;
 
    return correct ? HandResult.WIN : HandResult.LOSE;
}

// export function evaluateHand(currentHand: Hand, nextHand: Hand): HandResult {

//   // score equal to the sum of the values of the tiles in the current hand
//   const currentScore = calculateScore(currentHand); 
//   const nextScore = calculateScore(nextHand);

//     if (currentScore > nextScore) {
//         return HandResult.WIN;
//     }

//     return HandResult.LOSE;
  
// }

// export function evaluateHand(currentTotal: number, nextTotal: number, guess: BetDirection): HandResult {
//   if (nextTotal === currentTotal) return HandResult.LOSE; // tie — your call, but document it
//   const wentHigher = nextTotal > currentTotal;
//   const correct = guess === 'higher' ? wentHigher : !wentHigher;
//   return correct ? HandResult.WIN : HandResult.LOSE;
// }

// function calculateScore(hand: Hand): number {
//     return hand.tiles.reduce((total, tile) => total + tile.value, 0);
// }