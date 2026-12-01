import { describe, expect, it } from 'vitest';
import { PAIR_INTERPRETATIONS, getPairInterpretation } from './pair-interpretations';

describe('PAIR_INTERPRETATIONS', () => {
  it('contains all 45 unique normalized pairs', () => {
    expect(Object.keys(PAIR_INTERPRETATIONS).length).toBe(45);
    for (let a = 1; a <= 9; a++) {
      for (let b = a; b <= 9; b++) {
        expect(PAIR_INTERPRETATIONS[`${a}-${b}`]?.title).toBeTruthy();
      }
    }
  });

  it('resolves 1-8 the same from both orders', () => {
    expect(getPairInterpretation(1, 8).title).toBe('Независимость и сильная интуиция');
    expect(getPairInterpretation(8, 1).title).toBe('Независимость и сильная интуиция');
  });
});