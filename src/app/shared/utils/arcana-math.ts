import type { ReductionResult } from '../../core/models/calculation.model';

/** `arcana = ((sum - 1) % 22) + 1` for positive sums */
export function arcanaFromSum(sum: number): number {
  if (sum <= 0) {
    return 0;
  }
  return ((sum - 1) % 22) + 1;
}

/** Builds subtraction chain for UI (e.g. 36 → 14, or 46 → 24 → 2). */
export function reduceSumToArcana(sum: number): ReductionResult {
  if (sum <= 0) {
    return { sum: 0, arcanaNumber: 0, reductionSteps: [] };
  }

  const reductionSteps: number[] = [sum];
  let current = sum;
  while (current > 22) {
    current -= 22;
    reductionSteps.push(current);
  }

  return {
    sum,
    arcanaNumber: arcanaFromSum(sum),
    reductionSteps,
  };
}

export function toRomanArcana(n: number): string {
  const map: Record<number, string> = {
    1: 'I',
    2: 'II',
    3: 'III',
    4: 'IV',
    5: 'V',
    6: 'VI',
    7: 'VII',
    8: 'VIII',
    9: 'IX',
    10: 'X',
    11: 'XI',
    12: 'XII',
    13: 'XIII',
    14: 'XIV',
    15: 'XV',
    16: 'XVI',
    17: 'XVII',
    18: 'XVIII',
    19: 'XIX',
    20: 'XX',
    21: 'XXI',
    22: 'XXII',
  };
  return map[n] ?? String(n);
}