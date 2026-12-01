import { describe, expect, it } from 'vitest';
import { TOTAL_ARCANA_INTERPRETATIONS } from './total-arcana-interpretations.data';

describe('TOTAL_ARCANA_INTERPRETATIONS', () => {
  it('has all 22 total FIO arcana texts', () => {
    for (let n = 1; n <= 22; n++) {
      expect(TOTAL_ARCANA_INTERPRETATIONS[n]?.length).toBeGreaterThan(20);
    }
  });
});