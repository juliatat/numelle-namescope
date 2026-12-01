/** Assigns 1–9 cyclically in letter order (Спираль Судьбы, 9 columns). */
export function buildCyclicAlphabet(letters: readonly string[]): Record<string, number> {
  const map: Record<string, number> = {};
  letters.forEach((letter, index) => {
    map[letter.toUpperCase()] = (index % 9) + 1;
  });
  return map;
}