import type { ResolvedNumberPair } from '../core/models/number-pair.model';
import { formatPairDisplay, normalizePair } from '../shared/utils/number-pairs';
import { PAIR_INTERPRETATIONS_DATA } from './pair-interpretations.data';

export interface PairInterpretationEntry {
  title: string;
  description: string;
}

export const PAIR_INTERPRETATION_MISSING = 'Описание этой комбинации пока не добавлено.';

/** Нормализованный ключ `min-max`, например `1-8`. */
export const PAIR_INTERPRETATIONS: Record<string, PairInterpretationEntry> = {
  ...PAIR_INTERPRETATIONS_DATA,
};

export function getPairInterpretation(a: number, b: number): PairInterpretationEntry {
  const normalizedKey = normalizePair(a, b);
  const found = PAIR_INTERPRETATIONS[normalizedKey];
  if (found) {
    return found;
  }
  return {
    title: formatPairDisplay(
      Number(normalizedKey.split('-')[0]),
      Number(normalizedKey.split('-')[1]),
    ),
    description: PAIR_INTERPRETATION_MISSING,
  };
}

export function resolveNumberPair(a: number, b: number, index: number): ResolvedNumberPair {
  const text = getPairInterpretation(a, b);
  return {
    a,
    b,
    displayKey: formatPairDisplay(a, b),
    normalizedKey: normalizePair(a, b),
    title: text.title,
    description: text.description,
    index,
  };
}