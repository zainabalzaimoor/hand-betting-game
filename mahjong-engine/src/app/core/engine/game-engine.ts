import { Tile } from '../models/tile.model';
import { GameState, BetDirection } from '../models/game-state.model';
import { Hand } from '../models/hand.model';
import { createDeck, shuffleDeck } from '../factory/deck.factory';
import { evaluateHand, getHandTotal, HandResult } from '../evaluator/hand.evaluator';
import { valueStrategies } from '../strategies/value-strategies';
import { gameOverRules } from '../rules/game-over-rules';

export const HAND_SIZE = 4;

function createHand(tiles: Tile[], guess?: BetDirection, result?: HandResult): Hand {
    return {
        id: `hand-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        tiles,
        guess,
        result,
    };
}

function checkGameOver(state: GameState): boolean {
    return gameOverRules.some((rule) => rule(state));
}

/** Reshuffles the draw pile if it can't deal a full hand. Pure — returns a new state. */
function ensureDrawPileCanDeal(state: GameState): GameState {
    if (state.drawPile.length >= HAND_SIZE) return state;
 
    const freshDeck = shuffleDeck([...createDeck(), ...state.discardPile]);
 
    return {
        ...state,
        drawPile: freshDeck,
        discardPile: [],
        reshuffleCount: state.reshuffleCount + 1,
    };
}

/** Draws HAND_SIZE tiles off the top of the draw pile. Pure — returns new state + drawn tiles. */
function drawTiles(state: GameState): { state: GameState; tiles: Tile[] } {
    const tiles = state.drawPile.slice(0, HAND_SIZE);
    const remaining = state.drawPile.slice(HAND_SIZE);
    return { state: { ...state, drawPile: remaining }, tiles };
}

/** Creates a brand-new game: fresh shuffled deck, first hand already dealt. */
export function initGame(): GameState {
    let state: GameState = {
        hand: createHand([]),
        history: [],
        drawPile: shuffleDeck(createDeck()),
        discardPile: [],
        reshuffleCount: 0,
        score: 0,
        isGameOver: false,
    };
 
    state = ensureDrawPileCanDeal(state);
    const { state: drawnState, tiles } = drawTiles(state);
    const firstHand = createHand(tiles);
 
    return {
        ...drawnState,
        hand: firstHand,
        history: [firstHand],
    };
}

/**
 * The single entry point the UI calls when the player bets higher/lower.
 * Resolves the current round, deals the next hand, adjusts honor tile values
 * based on the outcome, and checks for game over — one pure state transition.
 */
export function placeBet(state: GameState, guess: BetDirection): GameState {
    if (state.isGameOver) return state;
 
    const previousHand = state.hand;
 
    // The resolved hand's tiles move to discard; make sure the pile can deal the next one.
    let nextState: GameState = {
        ...state,
        discardPile: [...state.discardPile, ...previousHand.tiles],
    };
    nextState = ensureDrawPileCanDeal(nextState);
 
    const { state: drawnState, tiles: drawnTiles } = drawTiles(nextState);
 
    // Evaluate BEFORE adjusting values — the comparison uses each tile's value
    // at the moment it was drawn. The win/lose result then drives the adjustment.
    const drawnHand = createHand(drawnTiles);
    const result = evaluateHand(previousHand, drawnHand, guess);
 
    // Apply the value strategy to every tile in the NEW hand only
    // ("specific to that tile" — only tiles actually in the winning/losing hand adjust).
    const adjustedTiles = drawnTiles.map((tile) => valueStrategies[tile.category](tile, result));
    const newHand = createHand(adjustedTiles, guess, result);
 
    // Scoring rule (undocumented in the brief — decision recorded here + README):
    // a correct guess scores the resolved hand's total; a wrong guess scores nothing.
    const scoreDelta = result === HandResult.WIN ? getHandTotal(previousHand) : 0;
 
    const finalState: GameState = {
        ...drawnState,
        hand: newHand,
        history: [...drawnState.history, newHand],
        score: drawnState.score + scoreDelta,
        isGameOver: false, // set correctly below
    };
 
    return {
        ...finalState,
        isGameOver: checkGameOver(finalState),
    };
}