import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getArcana } from '../../../data/arcana/arcana.data';
import type { FieldCalculation } from '../../../core/models/calculation.model';
import { NAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/name-arcana-interpretations.data';
import { SURNAME_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/surname-arcana-interpretations.data';
import { PATRONYMIC_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/patronymic-arcana-interpretations.data';
import { TOTAL_ARCANA_INTERPRETATIONS } from '../../../data/interpretations/total-arcana-interpretations.data';
import type { FioPosition } from '../../../core/models/arcana.model';
import { LetterSequenceComponent } from '../letter-sequence/letter-sequence.component';

@Component({
  selector: 'app-arcana-field-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LetterSequenceComponent],
  templateUrl: './arcana-field-card.component.html',
  styleUrl: './arcana-field-card.component.scss',
})
export class ArcanaFieldCardComponent {
  readonly title = input.required<string>();
  readonly field = input.required<FieldCalculation>();
  readonly position = input.required<FioPosition>();
  readonly highlight = input(false);

  readonly arcana = computed(() => getArcana(this.field().arcanaNumber));

  readonly interpretation = computed(() => {
    const n = this.field().arcanaNumber;
    const pos = this.position();
    if (pos === 'name') {
      return NAME_ARCANA_INTERPRETATIONS[n] ?? '';
    }
    if (pos === 'surname') {
      return SURNAME_ARCANA_INTERPRETATIONS[n] ?? '';
    }
    if (pos === 'patronymic') {
      return PATRONYMIC_ARCANA_INTERPRETATIONS[n] ?? '';
    }
    if (pos === 'total') {
      return TOTAL_ARCANA_INTERPRETATIONS[n] ?? '';
    }
    return '';
  });
}