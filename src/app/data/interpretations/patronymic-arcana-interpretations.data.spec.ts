import { describe, expect, it } from 'vitest';
import { PATRONYMIC_ARCANA_INTERPRETATIONS } from './patronymic-arcana-interpretations.data';

describe('PATRONYMIC_ARCANA_INTERPRETATIONS', () => {
  it('has all 22 arcana patronymic texts', () => {
    for (let n = 1; n <= 22; n++) {
      expect(PATRONYMIC_ARCANA_INTERPRETATIONS[n]?.length).toBeGreaterThan(20);
    }
  });
});