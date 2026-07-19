import { Component, OnInit, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/state/game-state.service';
import { ScoreRepositoryService } from '../../core/persistence/score-repository.service';

@Component({
  selector: 'app-game-over',
  standalone: true,
  templateUrl: './game-over.html',
  styleUrl: './game-over.css',
})
export class GameOverComponent implements OnInit {
  private readonly gameState = inject(GameStateService);
  private readonly scoreRepository = inject(ScoreRepositoryService);
  private readonly router = inject(Router);

  // Snapshot taken once, at construction — this screen shows a fixed final
  // score, not a live-updating one.
  readonly finalScore = this.gameState.score();

  constructor() {
    // Guard against someone navigating here directly with no finished game.
    effect(() => {
      if (!this.gameState.hasActiveGame()) {
        this.router.navigateByUrl('/');
      }
    });
  }

  ngOnInit(): void {
    this.scoreRepository.saveScore(this.finalScore);
  }

  playAgain(): void {
    this.gameState.startNewGame();
    this.router.navigateByUrl('/game');
  }

  backToMenu(): void {
    this.gameState.clearGame();
    this.router.navigateByUrl('/');
  }
}