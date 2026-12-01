import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FioSessionService } from '../../../core/services/fio-session.service';
import { ArcanaFieldCardComponent } from '../../../shared/components/arcana-field-card/arcana-field-card.component';
import { FioPairAnalysisService } from '../services/fio-pair-analysis.service';
import { NumberLinesBlockComponent } from '../../../shared/components/number-lines-block/number-lines-block.component';
import { FioExportService } from '../services/fio-export.service';
@Component({
  selector: 'app-fio-results-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ArcanaFieldCardComponent, NumberLinesBlockComponent],
  templateUrl: './fio-results.page.html',
  styleUrl: './fio-results.page.scss',
})
export class FioResultsPage {
  private readonly session = inject(FioSessionService);
  private readonly pairAnalysis = inject(FioPairAnalysisService);
  private readonly exportService = inject(FioExportService);

  readonly result = this.session.result;

  readonly numberLines = computed(() => {
    const r = this.result();
    return r ? this.pairAnalysis.analyze(r) : null;
  });

  downloadPdf(): void {
    const r = this.result();
    const lines = this.numberLines();
    if (!r || !lines) {
      return;
    }
    void this.exportService.downloadPdf(r, lines);
  }
}