import { Routes } from '@angular/router';
import { LandingComponent } from './features/landing/landing';
import { GameBoardComponent } from './features/game-board/game-board';
import { GameOverComponent } from './features/game-over/game-over';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'game', component: GameBoardComponent },
  { path: 'game-over', component: GameOverComponent },
  { path: '**', redirectTo: '' },
];