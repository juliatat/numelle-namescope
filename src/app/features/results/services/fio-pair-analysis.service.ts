import { Injectable } from '@angular/core';
import type { FioCalculationResult } from '../../../core/models/calculation.model';
import type {
  FieldPairSection,
  FioNumberLinesAnalysis,
  TransitionPairSection,
} from '../../../core/models/number-pair.model';
import { resolveNumberPair } from '../../../data/pair-interpretations';
import {
  generateAdjacentPairs,
  generateTransitionPair,
  sequenceFromLetters,
} from '../../../shared/utils/number-pairs';

const SECTION_GENITIVE: Record<string, string> = {
  Имя: 'имени',
  Фамилия: 'фамилии',
  Отчество: 'отчества',
};

@Injectable({ providedIn: 'root' })
export class FioPairAnalysisService {
  analyze(result: FioCalculationResult): FioNumberLinesAnalysis {
    const nameSeq = sequenceFromLetters(result.name.letters);
    const surnameSeq = sequenceFromLetters(result.surname.letters);
    const patronymicSeq = result.patronymic
      ? sequenceFromLetters(result.patronymic.letters)
      : [];

    return {
      name: this.buildFieldSection('Имя', result.name.raw, nameSeq),
      surname: this.buildFieldSection('Фамилия', result.surname.raw, surnameSeq),
      patronymic: result.patronymic
        ? this.buildFieldSection('Отчество', result.patronymic.raw, patronymicSeq)
        : null,
      transitions: this.buildTransitions(nameSeq, surnameSeq, patronymicSeq),
    };
  }

  private buildFieldSection(
    partTitle: string,
    raw: string,
    sequence: number[],
  ): FieldPairSection {
    const adjacent = generateAdjacentPairs(sequence);
    const pairs = adjacent.map(([a, b], index) => resolveNumberPair(a, b, index));
    const genitive = SECTION_GENITIVE[partTitle] ?? partTitle.toLowerCase();
    return {
      partTitle,
      sectionTitle: `Комбинации внутри ${genitive}`,
      raw,
      sequence,
      pairs,
    };
  }

  private buildTransitions(
    nameSeq: number[],
    surnameSeq: number[],
    patronymicSeq: number[],
  ): TransitionPairSection[] {
    const transitions: TransitionPairSection[] = [];

    const nameSurname = generateTransitionPair(nameSeq, surnameSeq);
    if (nameSurname) {
      const [fromDigit, toDigit] = nameSurname;
      transitions.push({
        id: 'name-surname',
        label: 'Имя → Фамилия',
        fromPart: 'Имя',
        toPart: 'Фамилия',
        fromDigit,
        toDigit,
        pair: resolveNumberPair(fromDigit, toDigit, 0),
      });
    }

    const namePatronymic = generateTransitionPair(nameSeq, patronymicSeq);
    if (namePatronymic) {
      const [fromDigit, toDigit] = namePatronymic;
      transitions.push({
        id: 'name-patronymic',
        label: 'Имя → Отчество',
        fromPart: 'Имя',
        toPart: 'Отчество',
        fromDigit,
        toDigit,
        pair: resolveNumberPair(fromDigit, toDigit, 0),
      });
    }

    const surnamePatronymic = generateTransitionPair(surnameSeq, patronymicSeq);
    if (surnamePatronymic) {
      const [fromDigit, toDigit] = surnamePatronymic;
      transitions.push({
        id: 'surname-patronymic',
        label: 'Фамилия → Отчество',
        fromPart: 'Фамилия',
        toPart: 'Отчество',
        fromDigit,
        toDigit,
        pair: resolveNumberPair(fromDigit, toDigit, 0),
      });
    }

    return transitions;
  }
}