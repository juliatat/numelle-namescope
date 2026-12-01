import { describe, expect, it } from 'vitest';
import {
  generateAdjacentPairs,
  generateTransitionPair,
  normalizePair,
} from './number-pairs';

describe('normalizePair', () => {
  it('treats order as irrelevant', () => {
    expect(normalizePair(8, 1)).toBe('1-8');
    expect(normalizePair(1, 8)).toBe('1-8');
    expect(normalizePair(6, 3)).toBe('3-6');
    expect(normalizePair(6, 6)).toBe('6-6');
  });
});

describe('generateAdjacentPairs', () => {
  it('builds all neighbors and keeps duplicates', () => {
    const seq = [8, 1, 6, 6, 4, 3, 3, 7];
    expect(generateAdjacentPairs(seq)).toEqual([
      [8, 1],
      [1, 6],
      [6, 6],
      [6, 4],
      [4, 3],
      [3, 3],
      [3, 7],
    ]);
  });

  it('returns empty for short sequences', () => {
    expect(generateAdjacentPairs([])).toEqual([]);
    expect(generateAdjacentPairs([5])).toEqual([]);
  });
});

describe('generateTransitionPair', () => {
  it('joins last of first and first of second', () => {
    expect(generateTransitionPair([8, 1, 7], [2, 5])).toEqual([7, 2]);
    expect(generateTransitionPair([1, 7], [9, 3])).toEqual([7, 9]);
    expect(generateTransitionPair([2, 5, 4, 8, 1], [9])).toEqual([1, 9]);
  });

  it('returns null if a sequence is empty', () => {
    expect(generateTransitionPair([], [2])).toBeNull();
    expect(generateTransitionPair([1], [])).toBeNull();
  });
});