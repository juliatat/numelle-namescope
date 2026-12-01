import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import type { AlphabetId } from '../../../core/models/alphabet.model';
import { FioCalculatorService, FioValidationError } from '../../../core/services/fio-calculator.service';
import { FioSessionService } from '../../../core/services/fio-session.service';
@Component({
  selector: 'app-fio-input-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './fio-input.page.html',
  styleUrl: './fio-input.page.scss',
})
export class FioInputPage {
  private readonly fb = inject(FormBuilder);
  private readonly calculator = inject(FioCalculatorService);
  private readonly session = inject(FioSessionService);
  private readonly router = inject(Router);

  readonly error = signal<string | null>(null);
  readonly alphabetTouched = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    surname: ['', Validators.required],
    patronymic: [''],
    alphabet: ['ru' as AlphabetId, Validators.required],
  });

  constructor() {
    const saved = this.session.result();
    if (saved) {
      this.form.patchValue({
        name: saved.input.name,
        surname: saved.input.surname,
        patronymic: saved.input.patronymic,
        alphabet: saved.input.alphabet,
      });
      this.alphabetTouched.set(true);
    }

    const fields = ['name', 'surname', 'patronymic'] as const;
    for (const key of fields) {
      this.form.controls[key].valueChanges.subscribe(() => this.tryAutoAlphabet());
    }
  }

  private tryAutoAlphabet(): void {
    if (this.alphabetTouched()) {
      return;
    }
    const { name, surname, patronymic } = this.form.getRawValue();
    const inferred = this.calculator.inferAlphabetFromFields(name, surname, patronymic);
    if (inferred) {
      this.form.controls.alphabet.setValue(inferred, { emitEvent: false });
    }
  }

  onAlphabetChange(): void {
    this.alphabetTouched.set(true);
  }

  submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.error.set('Заполните имя и фамилию.');
      return;
    }

    const value = this.form.getRawValue();
    try {
      const result = this.calculator.calculate({
        name: value.name,
        surname: value.surname,
        patronymic: value.patronymic,
        alphabet: value.alphabet,
      });
      this.session.saveResult(result);
      void this.router.navigate(['/result']);
    } catch (e) {
      if (e instanceof FioValidationError) {
        this.error.set(e.message);
      } else {
        this.error.set('Не удалось выполнить расчёт.');
      }
    }
  }
}