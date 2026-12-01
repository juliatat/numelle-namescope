import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FioCalculatorService } from '../../../core/services/fio-calculator.service';
import { FioPairAnalysisService } from './fio-pair-analysis.service';
import { PAIR_INTERPRETATIONS, getPairInterpretation } from '../../../data/pair-interpretations';

describe('FioPairAnalysisService', () => {
  const build = () => {
    TestBed.configureTestingModule({});
    const calc = TestBed.inject(FioCalculatorService);
    const pairs = TestBed.inject(FioPairAnalysisService);
    return { calc, pairs };
  };

  it('builds internal and transition pairs without altering arcana', () => {
    const { calc, pairs } = build();
    const before = calc.calculate({
      name: 'Александр',
      surname: 'Иванов',
      patronymic: 'Иванович',
      alphabet: 'ru',
    });
    const analysis = pairs.analyze(before);
    expect(analysis.name.pairs.length).toBe(before.name.letters.length - 1);
    expect(analysis.surname.pairs.length).toBeGreaterThan(0);

    const nameLast = before.name.letters.at(-1)!.value;
    const surnameFirst = before.surname.letters[0].value;
    const transition = analysis.transitions.find((t) => t.id === 'name-surname');
    expect(transition?.pair.a).toBe(nameLast);
    expect(transition?.pair.b).toBe(surnameFirst);

    const after = calc.calculate({
      name: 'Александр',
      surname: 'Иванов',
      patronymic: 'Иванович',
      alphabet: 'ru',
    });
    expect(after.name.arcanaNumber).toBe(before.name.arcanaNumber);
    expect(after.total.arcanaNumber).toBe(before.total.arcanaNumber);
  });

  it('omits patronymic section and related transitions when empty', () => {
    const { calc, pairs } = build();
    const result = calc.calculate({
      name: 'Анна',
      surname: 'Иванова',
      patronymic: '',
      alphabet: 'ru',
    });
    const analysis = pairs.analyze(result);
    expect(analysis.patronymic).toBeNull();
    expect(analysis.transitions.some((t) => t.id === 'name-patronymic')).toBe(false);
    expect(analysis.transitions.some((t) => t.id === 'surname-patronymic')).toBe(false);
    expect(analysis.transitions.some((t) => t.id === 'name-surname')).toBe(true);
  });

  it('uses same interpretation for 8–1 and 1–8', () => {
    PAIR_INTERPRETATIONS['1-8'] = { title: 'Тест', description: 'Одинаково' };
    expect(getPairInterpretation(8, 1).description).toBe('Одинаково');
    expect(getPairInterpretation(1, 8).description).toBe('Одинаково');
    delete PAIR_INTERPRETATIONS['1-8'];
  });
});