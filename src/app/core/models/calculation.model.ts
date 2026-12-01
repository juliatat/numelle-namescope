import type { AlphabetId } from './alphabet.model';

export interface LetterValue {
  letter: string;
  value: number;
}

export interface ReductionResult {
  sum: number;
  arcanaNumber: number;
  reductionSteps: readonly number[];
}

export interface FieldCalculation extends ReductionResult {
  raw: string;
  normalized: string;
  letters: readonly LetterValue[];
}

export interface FioCalculationInput {
  name: string;
  surname: string;
  patronymic: string;
  alphabet: AlphabetId;
}

export interface FioCalculationResult {
  input: FioCalculationInput;
  displayFio: string;
  name: FieldCalculation;
  surname: FieldCalculation;
  patronymic: FieldCalculation | null;
  total: FieldCalculation;
  calculatedAt: string;
}