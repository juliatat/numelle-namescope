import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type {
  FieldPairSection,
  FioNumberLinesAnalysis,
  ResolvedNumberPair,
  TransitionPairSection,
} from '../../../core/models/number-pair.model';

@Component({
  selector: 'app-number-lines-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './number-lines-block.component.html',
  styleUrl: './number-lines-block.component.scss',
})
export class NumberLinesBlockComponent {
  readonly analysis = input.required<FioNumberLinesAnalysis>();

  private readonly expanded = signal<ReadonlySet<string>>(new Set());

  sequenceLine(sequence: readonly number[]): string {
    return sequence.join(' · ');
  }

  pairKey(pair: ResolvedNumberPair, context: string): string {
    return `${context}:${pair.index}:${pair.displayKey}`;
  }

  isExpanded(key: string): boolean {
    return this.expanded().has(key);
  }

  toggle(key: string): void {
    this.expanded.update((set) => {
      const next = new Set(set);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  transitionKey(t: TransitionPairSection): string {
    return `transition:${t.id}`;
  }
}