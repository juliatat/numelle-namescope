import type { AlphabetId, AlphabetMeta } from '../../core/models/alphabet.model';
import { ENGLISH_ALPHABET } from './english.alphabet';
import { RUSSIAN_ALPHABET } from './russian.alphabet';

export const ALPHABETS: Record<AlphabetId, AlphabetMeta> = {
  ru: RUSSIAN_ALPHABET,
  en: ENGLISH_ALPHABET,
};

export function getAlphabet(id: AlphabetId): AlphabetMeta {
  return ALPHABETS[id];
}