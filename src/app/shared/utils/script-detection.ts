const CYRILLIC = /[\u0400-\u04FF]/;
const LATIN = /[A-Za-z]/;

export type DetectedScript = 'cyrillic' | 'latin' | 'empty' | 'mixed' | 'other';

export function detectScript(text: string): DetectedScript {
  const trimmed = text.trim();
  if (!trimmed) {
    return 'empty';
  }

  let hasCyrillic = false;
  let hasLatin = false;
  let hasOther = false;

  for (const char of trimmed) {
    if (/\s|[-‑–—]/.test(char)) {
      continue;
    }
    if (CYRILLIC.test(char)) {
      hasCyrillic = true;
    } else if (LATIN.test(char)) {
      hasLatin = true;
    } else {
      hasOther = true;
    }
  }

  if (hasCyrillic && hasLatin) {
    return 'mixed';
  }
  if (hasOther && !hasCyrillic && !hasLatin) {
    return 'other';
  }
  if (hasCyrillic) {
    return 'cyrillic';
  }
  if (hasLatin) {
    return 'latin';
  }
  return 'other';
}

export function normalizeFioPart(raw: string): string {
  return raw
    .trim()
    .replace(/[\s\-‑–—]+/g, '')
    .toUpperCase();
}