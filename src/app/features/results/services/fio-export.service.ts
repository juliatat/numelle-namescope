import { Injectable } from '@angular/core';
import type { Content, ContentCanvas, TDocumentDefinitions } from 'pdfmake/interfaces';
import { getArcana } from '../../../data/arcana/arcana.data';
import type { FieldCalculation, FioCalculationResult } from '../../../core/models/calculation.model';
import type {
  FieldPairSection,
  FioNumberLinesAnalysis,
  TransitionPairSection,
} from '../../../core/models/number-pair.model';
import { NAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/name-arcana-interpretations.data';
import { SURNAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/surname-arcana-interpretations.data';
import { PATRONYMIC_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/patronymic-arcana-interpretations.data';
import { TOTAL_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/total-arcana-interpretations.data';
import {
  fetchAsBase64,
  fetchAsDataUrl,
  NUMELLE_BRAND,
  NUMELLE_COLORS as COLORS,
  NUMELLE_PRODUCT,
} from '../../../shared/brand/numelle-brand';

type PdfMaker = {
  addVirtualFileSystem: (vfs: Record<string, string>) => void;
  addFonts: (fonts: Record<string, Record<string, string>>) => void;
  createPdf: (doc: TDocumentDefinitions) => { download: (name: string) => void };
};

@Injectable({ providedIn: 'root' })
export class FioExportService {
  private fontsReady: Promise<void> | null = null;
  private markDataUrl: Promise<string> | null = null;
  private logoDataUrl: Promise<string> | null = null;

  async downloadPdf(result: FioCalculationResult, numberLines: FioNumberLinesAnalysis): Promise<void> {
    const { default: pdfMake } = await import('pdfmake/build/pdfmake');
    const maker = pdfMake as unknown as PdfMaker;

    await this.ensureFonts(maker);
    const [logo, mark] = await Promise.all([this.getLogoDataUrl(), this.getMarkDataUrl()]);

    const doc = this.buildDocument(result, numberLines, logo, mark);
    const baseName = this.fileBaseName(result.displayFio);
    const stamp = result.calculatedAt.slice(0, 10);
    maker.createPdf(doc).download(`${baseName}-${stamp}.pdf`);
  }

  private ensureFonts(maker: PdfMaker): Promise<void> {
    this.fontsReady ??= (async () => {
      const [playfairRegular, playfairBold, montserratRegular, montserratMedium, montserratLight] =
        await Promise.all([
          fetchAsBase64('fonts/PlayfairDisplay-Regular.ttf'),
          fetchAsBase64('fonts/PlayfairDisplay-Bold.ttf'),
          fetchAsBase64('fonts/Montserrat-Regular.ttf'),
          fetchAsBase64('fonts/Montserrat-Medium.ttf'),
          fetchAsBase64('fonts/Montserrat-Light.ttf'),
        ]);

      maker.addVirtualFileSystem({
        'PlayfairDisplay-Regular.ttf': playfairRegular,
        'PlayfairDisplay-Bold.ttf': playfairBold,
        'Montserrat-Regular.ttf': montserratRegular,
        'Montserrat-Medium.ttf': montserratMedium,
        'Montserrat-Light.ttf': montserratLight,
      });

      maker.addFonts({
        Playfair: {
          normal: 'PlayfairDisplay-Regular.ttf',
          bold: 'PlayfairDisplay-Bold.ttf',
          italics: 'PlayfairDisplay-Regular.ttf',
          bolditalics: 'PlayfairDisplay-Bold.ttf',
        },
        Montserrat: {
          normal: 'Montserrat-Regular.ttf',
          bold: 'Montserrat-Medium.ttf',
          italics: 'Montserrat-Light.ttf',
          bolditalics: 'Montserrat-Medium.ttf',
        },
      });
    })();

    return this.fontsReady;
  }

  private getLogoDataUrl(): Promise<string> {
    this.logoDataUrl ??= fetchAsDataUrl('brand/numelle-logo.png', 'image/png');
    return this.logoDataUrl;
  }

  private getMarkDataUrl(): Promise<string> {
    this.markDataUrl ??= fetchAsDataUrl('brand/numelle-mark.png', 'image/png');
    return this.markDataUrl;
  }

  private buildDocument(
    r: FioCalculationResult,
    lines: FioNumberLinesAnalysis,
    logo: string,
    mark: string,
  ): TDocumentDefinitions {
    const content: Content[] = [
      ...this.coverBlock(r, logo),
      ...this.arcanaBlock('Фамилия', r.surname, SURNAME_ARCANA_INTERPRETATIONS),
      ...this.arcanaBlock('Имя', r.name, NAME_ARCANA_INTERPRETATIONS),
      ...(r.patronymic ? this.arcanaBlock('Отчество', r.patronymic, PATRONYMIC_ARCANA_INTERPRETATIONS) : []),
      ...this.arcanaBlock('Итоговая энергия ФИО', r.total, TOTAL_ARCANA_INTERPRETATIONS, true),
      ...this.linesIntro(),
    ];

    for (const section of [lines.surname, lines.name, lines.patronymic]) {
      if (section) {
        content.push(...this.pairSection(section));
      }
    }

    content.push(...this.transitionsSection(lines.transitions));

    return {
      content,
      pageSize: 'A4',
      pageMargins: [52, 48, 52, 72],
      defaultStyle: {
        font: 'Montserrat',
        fontSize: 10,
        lineHeight: 1.45,
        color: COLORS.ink,
      },
      background: (_page, pageSize) => ({
        canvas: [
          {
            type: 'rect',
            x: 0,
            y: 0,
            w: pageSize.width,
            h: pageSize.height,
            color: COLORS.bg,
          },
        ],
      }),
      styles: {
        header: {
          font: 'Playfair',
          fontSize: 20,
          bold: true,
          color: COLORS.ink,
          margin: [0, 0, 0, 8],
        },
        fio: {
          font: 'Playfair',
          fontSize: 13,
          color: COLORS.ink,
          characterSpacing: 0.6,
          margin: [0, 2, 0, 8],
        },
        meta: {
          font: 'Montserrat',
          fontSize: 8.5,
          color: COLORS.muted,
          margin: [0, 0, 0, 2],
        },
        sectionTitle: {
          font: 'Playfair',
          fontSize: 11,
          bold: true,
          color: COLORS.gold,
          characterSpacing: 1,
          margin: [0, 0, 0, 4],
        },
        fieldRaw: {
          font: 'Playfair',
          fontSize: 12.5,
          color: COLORS.ink,
          margin: [0, 0, 0, 5],
        },
        arcanaName: {
          font: 'Playfair',
          fontSize: 12.5,
          bold: true,
          color: COLORS.ink,
          margin: [0, 1, 0, 7],
        },
        body: {
          font: 'Montserrat',
          fontSize: 9.5,
          color: COLORS.soft,
          alignment: 'justify',
          lineHeight: 1.5,
        },
        subsection: {
          font: 'Playfair',
          fontSize: 12,
          bold: true,
          color: COLORS.ink,
          margin: [0, 0, 0, 4],
        },
        pairKey: {
          font: 'Playfair',
          fontSize: 10.5,
          bold: true,
          color: COLORS.gold,
        },
        pairTitle: {
          font: 'Playfair',
          fontSize: 10.5,
          color: COLORS.ink,
        },
        pairBody: {
          font: 'Montserrat',
          fontSize: 9,
          color: COLORS.soft,
          alignment: 'justify',
          lineHeight: 1.45,
          margin: [0, 4, 0, 0],
        },
        pageHeader: {
          font: 'Playfair',
          fontSize: 15,
          bold: true,
          color: COLORS.ink,
          margin: [0, 0, 0, 6],
        },
        pageLead: {
          font: 'Montserrat',
          fontSize: 9,
          color: COLORS.muted,
          margin: [0, 0, 0, 12],
        },
        transitionLabel: {
          font: 'Playfair',
          fontSize: 10.5,
          color: COLORS.ink,
          margin: [0, 0, 0, 5],
        },
      },
      footer: (currentPage, pageCount) => this.pageFooter(mark, currentPage, pageCount),
    };
  }

  private pageFooter(mark: string, currentPage: number, pageCount: number): Content {
    return {
      margin: [52, 0, 52, 22],
      stack: [
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 491,
              y2: 0,
              lineWidth: 0.5,
              lineColor: COLORS.line,
            },
          ],
          margin: [0, 0, 0, 10],
        },
        {
          columns: [
            {
              width: '*',
              columns: [
                {
                  image: mark,
                  width: 10,
                  margin: [0, 1, 6, 0],
                },
                {
                  width: 'auto',
                  text: NUMELLE_BRAND,
                  font: 'Playfair',
                  fontSize: 8,
                  color: COLORS.ink,
                  characterSpacing: 0.6,
                  margin: [0, 2, 0, 0],
                },
                {
                  width: 'auto',
                  text: NUMELLE_PRODUCT.toUpperCase(),
                  font: 'Montserrat',
                  fontSize: 4.5,
                  color: COLORS.muted,
                  characterSpacing: 0.25,
                  margin: [2, 0, 0, 0],
                },
              ],
              columnGap: 0,
            },
            {
              width: 48,
              text: `${currentPage}  /  ${pageCount}`,
              alignment: 'right',
              font: 'Playfair',
              fontSize: 8,
              color: COLORS.muted,
              margin: [0, 2, 0, 0],
            },
          ],
          columnGap: 12,
        },
      ],
    };
  }

  private coverBlock(r: FioCalculationResult, logo: string): Content[] {
    return [
      {
        image: logo,
        width: 118,
        alignment: 'center',
        margin: [0, 8, 0, 18],
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 180,
            y1: 0,
            x2: 311,
            y2: 0,
            lineWidth: 0.7,
            lineColor: COLORS.gold,
          },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        text: 'Результат расчёта',
        style: 'header',
        alignment: 'center',
      },
      {
        text: r.displayFio.toUpperCase(),
        style: 'fio',
        alignment: 'center',
      },
      {
        text: `Дата расчёта: ${new Date(r.calculatedAt).toLocaleString('ru-RU')}`,
        style: 'meta',
        alignment: 'center',
      },
      {
        text: `Алфавит: ${r.input.alphabet === 'ru' ? 'Русский' : 'English'}`,
        style: 'meta',
        alignment: 'center',
        margin: [0, 0, 0, 10],
      },
      this.divider(4, 18),
    ];
  }

  private linesIntro(): Content[] {
    return [
      {
        unbreakable: true,
        pageBreak: 'before',
        stack: [
          {
            text: 'Линии и комбинации чисел',
            style: 'pageHeader',
          },
          {
            canvas: [
              {
                type: 'line',
                x1: 0,
                y1: 0,
                x2: 72,
                y2: 0,
                lineWidth: 0.7,
                lineColor: COLORS.gold,
              },
            ],
            margin: [0, 0, 0, 10],
          },
          {
            text: 'Анализ сочетаний соседних чисел внутри ФИО и на переходах между его частями.',
            style: 'pageLead',
          },
        ],
      },
    ];
  }

  private arcanaBlock(
    title: string,
    field: FieldCalculation,
    interpretations: Record<number, string>,
    emphasize = false,
  ): Content[] {
    const arc = getArcana(field.arcanaNumber);
    const interpretation = interpretations[field.arcanaNumber]?.trim() ?? '';

    return [
      {
        unbreakable: true,
        stack: [
          {
            text: title.toUpperCase(),
            style: 'sectionTitle',
            margin: [0, emphasize ? 8 : 0, 0, 2],
          },
          {
            canvas: [
              {
                type: 'line',
                x1: 0,
                y1: 0,
                x2: 48,
                y2: 0,
                lineWidth: 0.7,
                lineColor: COLORS.gold,
              },
            ],
            margin: [0, 0, 0, 8],
          },
          { text: field.raw, style: 'fieldRaw' },
          {
            text: `${arc?.roman ?? field.arcanaNumber}  —  ${arc?.title ?? '—'}`,
            style: 'arcanaName',
          },
          ...(interpretation ? [{ text: interpretation, style: 'body' as const }] : []),
        ],
        margin: [0, 0, 0, 16],
      },
    ];
  }

  private pairSection(section: FieldPairSection): Content[] {
    const items: Content[] = [
      {
        unbreakable: true,
        stack: [
          { text: section.sectionTitle, style: 'subsection', margin: [0, 12, 0, 2] },
          { text: section.raw, style: 'meta', margin: [0, 0, 0, 2] },
          {
            text: `Числовая последовательность: ${section.sequence.join(' · ')}`,
            style: 'meta',
            margin: [0, 0, 0, 10],
          },
        ],
      },
    ];

    section.pairs.forEach((pair, index) => {
      items.push(
        this.pairCard(pair.displayKey, pair.title, pair.description, index < section.pairs.length - 1),
      );
    });

    return items;
  }

  private transitionsSection(transitions: readonly TransitionPairSection[]): Content[] {
    if (!transitions.length) {
      return [];
    }

    const items: Content[] = [
      {
        unbreakable: true,
        stack: [
          {
            text: 'Переходные комбинации',
            style: 'subsection',
            margin: [0, 18, 0, 4],
          },
          {
            canvas: [
              {
                type: 'line',
                x1: 0,
                y1: 0,
                x2: 48,
                y2: 0,
                lineWidth: 0.7,
                lineColor: COLORS.gold,
              },
            ],
            margin: [0, 0, 0, 10],
          },
        ],
      },
    ];

    transitions.forEach((t, index) => {
      items.push({
        unbreakable: true,
        stack: [
          {
            text: t.label.replace(/\u2192/g, '->'),
            style: 'transitionLabel',
          },
          this.pairCard(
            t.pair.displayKey,
            t.pair.title,
            t.pair.description,
            index < transitions.length - 1,
          ),
        ],
        margin: [0, 0, 0, 4],
      });
    });

    return items;
  }

  private pairCard(
    displayKey: string,
    title: string,
    description: string,
    withSeparator = false,
  ): Content {
    return {
      unbreakable: true,
      stack: [
        {
          columns: [
            { text: displayKey, style: 'pairKey', width: 'auto' },
            { text: '  —  ', color: COLORS.muted, width: 'auto' },
            { text: title, style: 'pairTitle', width: '*' },
          ],
        },
        { text: description, style: 'pairBody' },
      ],
      margin: [0, 0, 0, withSeparator ? 14 : 2],
    };
  }

  private divider(marginTop = 0, marginBottom = 12): ContentCanvas {
    return {
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: 491,
          y2: 0,
          lineWidth: 0.6,
          lineColor: COLORS.line,
        },
      ],
      margin: [0, marginTop, 0, marginBottom],
    };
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
