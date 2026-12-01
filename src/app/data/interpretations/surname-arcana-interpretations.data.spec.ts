import { describe, expect, it } from 'vitest';
import { SURNAME_ARCANA_INTERPRETATIONS } from './surname-arcana-interpretations.data';

describe('SURNAME_ARCANA_INTERPRETATIONS', () => {
  it('has all 22 arcana surname texts', () => {
    for (let n = 1; n <= 22; n++) {
      expect(SURNAME_ARCANA_INTERPRETATIONS[n]?.length).toBeGreaterThan(20);
    }
  });
});