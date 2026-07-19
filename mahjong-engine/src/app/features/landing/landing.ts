import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { GameStateService } from '../../core/state/game-state.service';
import { ScoreRepositoryService } from '../../core/persistence/score-repository.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class LandingComponent {
  private readonly gameState = inject(GameStateService);
  private readonly scoreRepository = inject(ScoreRepositoryService);
  private readonly router = inject(Router);

  // Snapshot read on load — fine here since scores only change once a game
  // finishes, and this component is freshly created every time you land here.
  readonly topScores = this.scoreRepository.getTopScores();

  startGame(): void {
    this.gameState.startNewGame();
    this.router.navigateByUrl('/game');
  }
}