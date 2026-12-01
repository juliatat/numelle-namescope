import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FioCalculatorService, FioValidationError } from './fio-calculator.service';
import { RUSSIAN_ALPHABET_ORDER } from '../../data/alphabets/russian.alphabet';
import { ENGLISH_ALPHABET_ORDER } from '../../data/alphabets/english.alphabet';
import { getAlphabet } from '../../data/alphabets';
import { arcanaFromSum } from '../../shared/utils/arcana-math';

describe('FioCalculatorService', () => {
  const service = () => {
    TestBed.configureTestingModule({});
    return TestBed.inject(FioCalculatorService);
  };

  it('calculates АЛЕКСАНДР → XIV (14)', () => {
    const result = service().calculate({
      name: 'Александр',
      surname: 'Тест',
      patronymic: '',
      alphabet: 'ru',
    });
    expect(result.name.sum).toBe(36);
    expect(result.name.arcanaNumber).toBe(14);
  });

  it('calculates surname Александров → II (2)', () => {
    const result = service().calculate({
      name: 'Александр',
      surname: 'Александров',
      patronymic: '',
      alphabet: 'ru',
    });
    expect(result.surname.sum).toBe(46);
    expect(result.surname.arcanaNumber).toBe(2);
  });

  it('treats Ё as Е (value 6)', () => {
    const calc = service();
    const withYo = calc.calculate({
      name: 'Алёша',
      surname: 'Иванов',
      patronymic: '',
      alphabet: 'ru',
    });
    const withE = calc.calculate({
      name: 'Алеша',
      surname: 'Иванов',
      patronymic: '',
      alphabet: 'ru',
    });
    expect(withYo.name.sum).toBe(withE.name.sum);
  });

  it('ignores spaces and hyphens', () => {
    const calc = service();
    const plain = calc.calculate({
      name: 'Анна',
      surname: 'Иванова',
      patronymic: '',
      alphabet: 'ru',
    });
    const spaced = calc.calculate({
      name: ' А н н а ',
      surname: 'Ива-нова',
      patronymic: '',
      alphabet: 'ru',
    });
    expect(plain.name.sum).toBe(spaced.name.sum);
    expect(plain.surname.sum).toBe(spaced.surname.sum);
  });

  it('skips empty patronymic', () => {
    const result = service().calculate({
      name: 'Иван',
      surname: 'Иванов',
      patronymic: '',
      alphabet: 'ru',
    });
    expect(result.patronymic).toBeNull();
  });

  it('total FIO uses sum of letter values, not arcana sum', () => {
    const result = service().calculate({
      name: 'Александр',
      surname: 'Александров',
      patronymic: 'Александрович',
      alphabet: 'ru',
    });
    const letterSum =
      result.name.sum + result.surname.sum + (result.patronymic?.sum ?? 0);
    expect(result.total.sum).toBe(letterSum);
    expect(result.total.arcanaNumber).toBe(arcanaFromSum(letterSum));
    expect(result.total.arcanaNumber).toBe(arcanaFromSum(letterSum));
    expect(result.total.letters.length).toBe(
      result.name.letters.length +
        result.surname.letters.length +
        (result.patronymic?.letters.length ?? 0),
    );
  });

  it('rejects mixed scripts', () => {
    expect(() =>
      service().calculate({
        name: 'John',
        surname: 'Иванов',
        patronymic: '',
        alphabet: 'ru',
      }),
    ).toThrow(FioValidationError);
  });

  it('rejects wrong script for alphabet', () => {
    expect(() =>
      service().calculate({
        name: 'Иван',
        surname: 'Иванов',
        patronymic: '',
        alphabet: 'en',
      }),
    ).toThrow(FioValidationError);
  });

  it('covers every Russian letter 1-9', () => {
    const map = getAlphabet('ru').letterValues;
    for (const letter of RUSSIAN_ALPHABET_ORDER) {
      const v = map[letter];
      expect(v, letter).toBeGreaterThanOrEqual(1);
      expect(v, letter).toBeLessThanOrEqual(9);
    }
    expect(Object.keys(map).length).toBe(RUSSIAN_ALPHABET_ORDER.length);
  });

  it('covers every English letter 1-9', () => {
    const map = getAlphabet('en').letterValues;
    for (const letter of ENGLISH_ALPHABET_ORDER) {
      const v = map[letter];
      expect(v, letter).toBeGreaterThanOrEqual(1);
      expect(v, letter).toBeLessThanOrEqual(9);
    }
  });

  it('English A=1 Z=8 cyclic', () => {
    const map = getAlphabet('en').letterValues;
    expect(map['A']).toBe(1);
    expect(map['I']).toBe(9);
    expect(map['R']).toBe(9);
    expect(map['S']).toBe(1);
    expect(map['Z']).toBe(8);
  });
});