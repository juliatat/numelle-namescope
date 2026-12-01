export interface ResolvedNumberPair {
  readonly a: number;
  readonly b: number;
  readonly displayKey: string;
  readonly title: string;
  readonly description: string;
  readonly index: number;
}

export interface FieldPairSection {
  readonly partTitle: string;
  readonly sectionTitle: string;
  readonly raw: string;
  readonly sequence: readonly number[];
  readonly pairs: readonly ResolvedNumberPair[];
}

export type FioTransitionId = 'name-surname' | 'name-patronymic' | 'surname-patronymic';

export interface TransitionPairSection {
  readonly id: FioTransitionId;
  readonly label: string;
  readonly pair: ResolvedNumberPair;
}

export interface FioNumberLinesAnalysis {
  readonly name: FieldPairSection;
  readonly surname: FieldPairSection;
  readonly patronymic: FieldPairSection | null;
  readonly transitions: readonly TransitionPairSection[];
}