import { describe, expect, it } from 'vitest';
import { arcanaFromSum, reduceSumToArcana } from './arcana-math';

describe('arcanaFromSum', () => {
  it('maps boundary values', () => {
    expect(arcanaFromSum(1)).toBe(1);
    expect(arcanaFromSum(22)).toBe(22);
    expect(arcanaFromSum(23)).toBe(1);
    expect(arcanaFromSum(44)).toBe(22);
    expect(arcanaFromSum(45)).toBe(1);
    expect(arcanaFromSum(36)).toBe(14);
  });

  it('returns 0 for non-positive', () => {
    expect(arcanaFromSum(0)).toBe(0);
  });
});

describe('reduceSumToArcana', () => {
  it('builds subtraction steps', () => {
    expect(reduceSumToArcana(36).reductionSteps).toEqual([36, 14]);
    expect(reduceSumToArcana(46).reductionSteps).toEqual([46, 24, 2]);
  });
});