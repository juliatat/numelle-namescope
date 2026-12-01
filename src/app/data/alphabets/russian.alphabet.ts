import type { AlphabetMeta } from '../../core/models/alphabet.model';
import { buildCyclicAlphabet } from './build-alphabet';

const RUSSIAN_LETTERS = [
  'А',
  'Б',
  'В',
  'Г',
  'Д',
  'Е',
  'Ё',
  'Ж',
  'З',
  'И',
  'Й',
  'К',
  'Л',
  'М',
  'Н',
  'О',
  'П',
  'Р',
  'С',
  'Т',
  'У',
  'Ф',
  'Х',
  'Ц',
  'Ч',
  'Ш',
  'Щ',
  'Ъ',
  'Ы',
  'Ь',
  'Э',
  'Ю',
  'Я',
] as const;

const letterValues = buildCyclicAlphabet(RUSSIAN_LETTERS);

// По методике Ё приравнивается к Е (6), а не к позиции в алфавитном ряду (7).
letterValues['Ё'] = letterValues['Е'];

export const RUSSIAN_ALPHABET: AlphabetMeta = {
  id: 'ru',
  label: 'Русский',
  verificationStatus: 'VERIFIED',
  verificationNote:
    'Таблица 9 колонок (цикл 1–9) по методике Е. Арсеневой «Спираль Судьбы»; сверено на примере АЛЕКСАНДР → 36 → XIV.',
  letterValues,
};

export const RUSSIAN_ALPHABET_ORDER = RUSSIAN_LETTERS;