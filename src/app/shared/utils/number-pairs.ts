export function normalizePair(a: number, b: number): string {
  return [a, b].sort((x, y) => x - y).join('-');
}

export function formatPairDisplay(a: number, b: number): string {
  return `${a}–${b}`;
}

export function generateAdjacentPairs(sequence: readonly number[]): [number, number][] {
  if (sequence.length < 2) {
    return [];
  }
  return sequence.slice(0, -1).map((value, index) => [value, sequence[index + 1]]);
}

export function generateTransitionPair(
  firstSequence: readonly number[],
  secondSequence: readonly number[],
): [number, number] | null {
  if (!firstSequence.length || !secondSequence.length) {
    return null;
  }
  return [firstSequence[firstSequence.length - 1], secondSequence[0]];
}

export function sequenceFromLetters(letters: readonly { value: number }[]): number[] {
  return letters.map((l) => l.value);
}