import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/state/game-state.service';
import { BetDirection } from '../../core/models/game-state.model';
import { Hand } from '../../core/models/hand.model';
import { Tile, TileCategory, TileSuit } from '../../core/models/tile.model';
import { getHandTotal } from '../../core/evaluator/hand.evaluator';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-board.html',
  styleUrl: './game-board.css',
})
export class GameBoardComponent {
  readonly gameState = inject(GameStateService);
  private readonly router = inject(Router);

  readonly TileCategory = TileCategory; // exposed for template *ngIf/class checks

  constructor() {
    effect(() => {
      if (!this.gameState.hasActiveGame()) {
        this.router.navigateByUrl('/');
        return;
      }
      if (this.gameState.isGameOver()) {
        this.router.navigateByUrl('/game-over');
      }
    });
  }

  bet(direction: BetDirection): void {
    this.gameState.placeBet(direction);
  }

  exitToMenu(): void {
    this.gameState.clearGame();
    this.router.navigateByUrl('/');
  }

  getTotal(hand: Hand): number {
    return getHandTotal(hand);
  }

  /** Tile ids are stable for the whole game (a physical tile keeps its id as
   *  it cycles through piles) — so tracking by tile.id alone wouldn't force
   *  Angular to recreate a tile that happens to reappear in a later hand.
   *  Combining with the current hand's id (regenerated fresh every round)
   *  guarantees a new DOM node each round, which is what replays the CSS
   *  deal-in animation with no extra trigger logic needed. */
  trackByTileId = (_index: number, tile: Tile): string => {
    const handId = this.gameState.currentHand()?.id ?? '';
    return `${handId}-${tile.id}`;
  };

  /** Human-readable tile name for display — parses the id for dragon/wind names
   *  since the Tile model itself only stores category + value + optional suit. */
  getTileName(tile: Tile): string {
    if (tile.category === TileCategory.Number) {
      const suitName =
        tile.suit === TileSuit.Bamboo ? 'Bamboo' : tile.suit === TileSuit.Character ? 'Character' : 'Dot';
      return `${tile.value} of ${suitName}`;
    }
    const namePart = tile.id.split('-')[1] ?? '';
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
  }

  /** Single-letter/number face shown large on the tile itself. */
  getTileFace(tile: Tile): string {
    if (tile.category === TileCategory.Number) return `${tile.value}`;
    const namePart = tile.id.split('-')[1] ?? '?';
    return namePart.charAt(0).toUpperCase();
  }
}