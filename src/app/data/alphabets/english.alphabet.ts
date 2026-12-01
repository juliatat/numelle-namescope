import type { AlphabetMeta } from '../../core/models/alphabet.model';
import { buildCyclicAlphabet } from './build-alphabet';

const ENGLISH_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const letterValues = buildCyclicAlphabet(ENGLISH_LETTERS);

export const ENGLISH_ALPHABET: AlphabetMeta = {
  id: 'en',
  label: 'English',
  verificationStatus: 'VERIFIED',
  verificationNote:
    '9 колонок (цикл 1–9), аналогично русскому; подтверждено владельцем приложения.',
  letterValues,
};

export const ENGLISH_ALPHABET_ORDER = ENGLISH_LETTERS;