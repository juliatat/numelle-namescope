import { describe, expect, it } from 'vitest';
import { ARCANA, getArcana } from './arcana.data';
import { toRomanArcana } from '../../shared/utils/arcana-math';

describe('arcana data', () => {
  it('has 22 arcana with matching roman and title', () => {
    expect(ARCANA.length).toBe(22);
    for (const a of ARCANA) {
      expect(a.roman).toBe(toRomanArcana(a.number));
      expect(getArcana(a.number)?.title).toBe(a.title);
    }
    expect(getArcana(8)?.title).toBe('Справедливость');
    expect(getArcana(11)?.title).toBe('Сила');
  });
});