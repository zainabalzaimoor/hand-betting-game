import { Injectable } from '@angular/core';

const STORAGE_KEY = 'mahjong-hilo-top-scores';
const MAX_SCORES = 5;

/**
 * Only this file knows localStorage exists. If this ever becomes a real
 * backend, this is the only file that changes — components and the state
 * service never touch storage directly.
 */
@Injectable({ providedIn: 'root' })
export class ScoreRepositoryService {
  getTopScores(): number[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  }

  saveScore(score: number): void {
    const scores = [...this.getTopScores(), score]
      .sort((a, b) => b - a)
      .slice(0, MAX_SCORES);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch {
      // localStorage unavailable (e.g. private browsing) — non-critical, fail silently
    }
  }
}