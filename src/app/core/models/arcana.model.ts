export interface ArcanaDefinition {
  number: number;
  roman: string;
  title: string;
  shortDescription: string;
  keywords: readonly string[];
  positive: readonly string[];
  challenges: readonly string[];
  extended: string;
}

export type FioPosition = 'name' | 'surname' | 'patronymic' | 'total';