import { Injectable, signal } from '@angular/core';
import type { FioCalculationResult } from '../models/calculation.model';

const STORAGE_KEY = 'numelle-namescope:last-result';

@Injectable({ providedIn: 'root' })
export class FioSessionService {
  readonly result = signal<FioCalculationResult | null>(this.loadFromStorage());

  saveResult(result: FioCalculationResult): void {
    this.result.set(result);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch {
      /* private mode / quota */
    }
  }

  clear(): void {
    this.result.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  private loadFromStorage(): FioCalculationResult | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as FioCalculationResult;
    } catch {
      return null;
    }
  }
}