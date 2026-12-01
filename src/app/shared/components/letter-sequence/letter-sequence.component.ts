import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { LetterValue } from '../../../core/models/calculation.model';

@Component({
  selector: 'app-letter-sequence',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './letter-sequence.component.html',
  styleUrl: './letter-sequence.component.scss',
})
export class LetterSequenceComponent {
  readonly letters = input.required<readonly LetterValue[]>();

  compactLine(): string {
    return this.letters().map((l) => l.value).join(' · ');
  }
}