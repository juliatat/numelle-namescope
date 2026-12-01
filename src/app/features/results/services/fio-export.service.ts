import { Injectable } from '@angular/core';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { getArcana } from '../../../data/arcana/arcana.data';
import type { FioCalculationResult } from '../../../core/models/calculation.model';
import type { FieldCalculation } from '../../../core/models/calculation.model';
import type { FioNumberLinesAnalysis } from '../../../core/models/number-pair.model';
import { NAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/name-arcana-interpretations.data';
import { SURNAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/surname-arcana-interpretations.data';
import { PATRONYMIC_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/patronymic-arcana-interpretations.data';
import { TOTAL_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/total-arcana-interpretations.data';

@Injectable({ providedIn: 'root' })
export class FioExportService {
  async downloadPdf(result: FioCalculationResult, numberLines: FioNumberLinesAnalysis): Promise<void> {
    const [{ default: pdfMake }, { default: robotoFonts }] = await Promise.all([
      import('pdfmake/build/pdfmake'),
      import('pdfmake/build/fonts/Roboto'),
    ]);
    const maker = pdfMake as typeof pdfMake & {
      addFontContainer: (container: { vfs?: Record<string, string>; fonts: unknown }) => void;
    };
    maker.addFontContainer(robotoFonts);

    const doc = this.buildDocument(result, numberLines);
    const baseName = this.fileBaseName(result.displayFio);
    const stamp = result.calculatedAt.slice(0, 10);
    maker.createPdf(doc).download(`${baseName}-${stamp}.pdf`);
  }

  private buildDocument(
    r: FioCalculationResult,
    lines: FioNumberLinesAnalysis,
  ): TDocumentDefinitions {
    const content: Content[] = [
      { text: 'Результат расчёта ФИО', style: 'header' },
      {
        text: `Дата: ${new Date(r.calculatedAt).toLocaleString('ru-RU')}`,
        style: 'meta',
      },
      { text: r.displayFio, style: 'fio' },
      {
        text: `Алфавит: ${r.input.alphabet === 'ru' ? 'Русский' : 'English'}`,
        style: 'meta',
        margin: [0, 0, 0, 12],
      },
      ...this.arcanaSection('Аркан фамилии', r.surname, SURNAME_ARCANA_INTERPRETATIONS, true),
      ...this.arcanaSection('Аркан имени', r.name, NAME_ARCANA_INTERPRETATIONS, true),
      ...(r.patronymic
        ? this.arcanaSection(
            'Аркан отчества',
            r.patronymic,
            PATRONYMIC_ARCANA_INTERPRETATIONS,
            true,
          )
        : []),
      ...this.arcanaSection('Итоговый Аркан ФИО', r.total, TOTAL_ARCANA_INTERPRETATIONS, false),
      { text: 'Линии и комбинации чисел', style: 'section', pageBreak: 'before' },
      {
        text: 'Анализ сочетаний соседних чисел внутри ФИО и на переходах между его частями',
        style: 'meta',
        margin: [0, 0, 0, 8],
      },
    ];

    for (const section of [lines.surname, lines.name, lines.patronymic]) {
      if (!section) {
        continue;
      }
        content.push(
          { text: section.sectionTitle, style: 'subsection' },
          { text: section.raw, style: 'fieldRaw' },
          {
            text: `Числовая последовательность: ${section.sequence.join(' · ')}`,
            style: 'meta',
          },
        );
      for (const pair of section.pairs) {
        content.push(
          { text: `${pair.displayKey} — ${pair.title}`, style: 'pairTitle' },
          { text: pair.description, style: 'body', margin: [0, 0, 0, 8] },
        );
      }
    }

    content.push({ text: 'Переходные комбинации', style: 'subsection', margin: [0, 12, 0, 4] });
    for (const t of lines.transitions) {
      content.push(
        { text: t.label, style: 'pairTitle' },
        {
          text: `Последняя цифра ${t.fromPart}: ${t.fromDigit}, первая цифра ${t.toPart}: ${t.toDigit}, комбинация: ${t.pair.displayKey}`,
          style: 'meta',
        },
        { text: `${t.pair.displayKey} — ${t.pair.title}`, style: 'pairTitle', margin: [0, 4, 0, 0] },
        { text: t.pair.description, style: 'body', margin: [0, 0, 0, 10] },
      );
    }

    return {
      content,
      defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.25 },
      styles: {
        header: { fontSize: 16, bold: true, margin: [0, 0, 0, 8] },
        fio: { fontSize: 13, bold: true, margin: [0, 4, 0, 4] },
        section: { fontSize: 13, bold: true, margin: [0, 8, 0, 4] },
        subsection: { fontSize: 11, bold: true, margin: [0, 10, 0, 4] },
        fieldRaw: { fontSize: 11, margin: [0, 0, 0, 4] },
        arcanaLine: { fontSize: 12, bold: true, margin: [0, 4, 0, 6] },
        pairTitle: { fontSize: 10, bold: true },
        meta: { fontSize: 9, color: '#555555' },
        body: { fontSize: 10 },
      },
      pageMargins: [48, 48, 48, 48],
    };
  }

  private arcanaSection(
    title: string,
    field: FieldCalculation,
    interpretations: Record<number, string>,
    showSequence: boolean,
  ): Content[] {
    const arc = getArcana(field.arcanaNumber);
    const block: Content[] = [
      { text: title, style: 'section', margin: [0, 12, 0, 4] },
      { text: field.raw, style: 'fieldRaw' },
    ];
    if (showSequence && field.letters.length) {
      block.push({
        text: `Числовая последовательность: ${field.letters.map((l) => l.value).join(' · ')}`,
        style: 'meta',
      });
    }
    block.push(
      {
        text: `${arc?.roman ?? field.arcanaNumber} — ${arc?.title ?? '—'}`,
        style: 'arcanaLine',
      },
      {
        text: interpretations[field.arcanaNumber] ?? '',
        style: 'body',
        margin: [0, 0, 0, 4],
      },
    );
    return block;
  }

  private fileBaseName(displayFio: string): string {
    const slug = displayFio
      .trim()
      .replace(/[\s]+/g, '-')
      .replace(/[^\p{L}\p{N}-]/gu, '')
      .slice(0, 48);
    return `numelle-namescope-${slug || 'result'}`;
  }
}