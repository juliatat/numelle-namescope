import { Injectable } from '@angular/core';
import { getAlphabet } from '../../data/alphabets';
import type { AlphabetId } from '../models/alphabet.model';
import type {
  FieldCalculation,
  FioCalculationInput,
  FioCalculationResult,
  LetterValue,
} from '../models/calculation.model';
import { reduceSumToArcana } from '../../shared/utils/arcana-math';
import { detectScript, normalizeFioPart } from '../../shared/utils/script-detection';

export class FioValidationError extends Error {
  constructor(
    message: string,
    readonly field?: 'name' | 'surname' | 'patronymic' | 'alphabet',
  ) {
    super(message);
    this.name = 'FioValidationError';
  }
}

@Injectable({ providedIn: 'root' })
export class FioCalculatorService {
  calculate(input: FioCalculationInput): FioCalculationResult {
    this.validateInput(input);

    const alphabet = getAlphabet(input.alphabet);
    const name = this.calculateField(input.name, alphabet.letterValues);
    const surname = this.calculateField(input.surname, alphabet.letterValues);
    const patronymic =
      input.patronymic.trim().length > 0
        ? this.calculateField(input.patronymic, alphabet.letterValues)
        : null;

    const allLetters: LetterValue[] = [
      ...name.letters,
      ...surname.letters,
      ...(patronymic?.letters ?? []),
    ];
    const totalSum = allLetters.reduce((acc, l) => acc + l.value, 0);
    const totalReduction = reduceSumToArcana(totalSum);

    const displayParts = [input.surname.trim(), input.name.trim()];
    if (input.patronymic.trim()) {
      displayParts.push(input.patronymic.trim());
    }

    const total: FieldCalculation = {
      raw: displayParts.join(' '),
      normalized: [...surname.letters, ...name.letters, ...(patronymic?.letters ?? [])]
        .map((l) => l.letter)
        .join(''),
      letters: allLetters,
      ...totalReduction,
    };

    return {
      input,
      displayFio: displayParts.join(' '),
      name,
      surname,
      patronymic,
      total,
      calculatedAt: new Date().toISOString(),
    };
  }

  private validateInput(input: FioCalculationInput): void {
    if (!input.name.trim()) {
      throw new FioValidationError('Введите имя.', 'name');
    }
    if (!input.surname.trim()) {
      throw new FioValidationError('Введите фамилию.', 'surname');
    }

    const expectedScript = input.alphabet === 'ru' ? 'cyrillic' : 'latin';

    for (const [field, value] of [
      ['name', input.name],
      ['surname', input.surname],
      ['patronymic', input.patronymic],
    ] as const) {
      if (!value.trim()) {
        if (field === 'patronymic') {
          continue;
        }
        continue;
      }
      const script = detectScript(value);
      if (script === 'mixed') {
        throw new FioValidationError(
          'В одном поле нельзя смешивать кириллицу и латиницу.',
          field,
        );
      }
      if (script === 'other') {
        throw new FioValidationError(
          'Используйте только буквы выбранного алфавита.',
          field,
        );
      }
      if (script !== 'empty' && script !== expectedScript) {
        throw new FioValidationError(
          input.alphabet === 'ru'
            ? 'Для русского алфавита используйте кириллицу.'
            : 'For English alphabet use Latin letters.',
          field,
        );
      }
    }
  }

  private calculateField(
    raw: string,
    letterValues: Readonly<Record<string, number>>,
  ): FieldCalculation {
    const normalized = normalizeFioPart(raw);
    const letters: LetterValue[] = [];

    for (const char of normalized) {
      const value = letterValues[char];
      if (value === undefined) {
        throw new FioValidationError(`Недопустимый символ: «${char}».`);
      }
      letters.push({ letter: char, value });
    }

    const sum = letters.reduce((acc, l) => acc + l.value, 0);
    const reduction = reduceSumToArcana(sum);

    return {
      raw: raw.trim(),
      normalized,
      letters,
      ...reduction,
    };
  }

  inferAlphabetFromFields(name: string, surname: string, patronymic: string): AlphabetId | null {
    const combined = `${name}${surname}${patronymic}`;
    const script = detectScript(combined);
    if (script === 'cyrillic') {
      return 'ru';
    }
    if (script === 'latin') {
      return 'en';
    }
    return null;
  }
}