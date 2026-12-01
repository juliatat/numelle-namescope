export type AlphabetId = 'ru' | 'en';

export type AlphabetVerificationStatus = 'VERIFIED' | 'NOT_VERIFIED';

export interface AlphabetMeta {
  id: AlphabetId;
  label: string;
  verificationStatus: AlphabetVerificationStatus;
  verificationNote: string;
  /** Map uppercase letter → value 1–9 */
  letterValues: Readonly<Record<string, number>>;
}