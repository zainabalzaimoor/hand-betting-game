import { GameState } from '../models/game-state.model';

type GameOverRule = (gameState: GameState) => boolean;

// Checks every tile currently in play, not just honor tiles. This is safe as-is:
// number tile values are fixed at their face value (1-9) and can never reach
// <=0 or >=10, so only dragons/winds can ever actually trip this rule.
// Left un-filtered deliberately to keep the rule simple; noted here so it
// doesn't read as an oversight.

const tileValueThreshold: GameOverRule = (gameState) => {
 
    const allTiles = [...gameState.drawPile, ...gameState.discardPile, ...gameState.hand.tiles];
 
    return allTiles.some(tile => tile.value <= 0 || tile.value >= 10);
};
 
const reshuffleLimitRule: GameOverRule = (gameState) => {
    return gameState.reshuffleCount >= 3;
};
 
export const gameOverRules: GameOverRule[] = [
    tileValueThreshold,
    reshuffleLimitRule,
];