import { describe, expect, it } from 'vitest';
import { NAME_ARCANA_INTERPRETATIONS } from './name-arcana-interpretations.data';

describe('NAME_ARCANA_INTERPRETATIONS', () => {
  it('has all 22 arcana name texts', () => {
    for (let n = 1; n <= 22; n++) {
      expect(NAME_ARCANA_INTERPRETATIONS[n]?.length).toBeGreaterThan(20);
    }
  });
});