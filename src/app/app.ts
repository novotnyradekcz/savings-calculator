import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatToolbarModule } from '@angular/material/toolbar';
import { startWith } from 'rxjs';
import { GrowthChart } from './growth-chart/growth-chart';
import { MAX_YEARS, projectSavings, SavingsProjection } from './savings/savings-projection';

function finiteNumber(control: AbstractControl): ValidationErrors | null {
  return control.value === null ||
    (typeof control.value === 'number' && Number.isFinite(control.value))
    ? null
    : { finite: true };
}

function wholeNumber(control: AbstractControl): ValidationErrors | null {
  return control.value === null || Number.isInteger(control.value) ? null : { wholeNumber: true };
}

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    DecimalPipe,
    GrowthChart,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatToolbarModule,
  ],
  providers: [{
    provide: ErrorStateMatcher,
    useValue: {
      isErrorState: (control: FormControl | null) =>
        !!control && control.invalid && (control.dirty || control.touched),
    },
  }],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly form = new FormGroup({
    initialSavings: new FormControl<number | null>(10000, [
      Validators.required,
      Validators.min(0),
      finiteNumber,
    ]),
    monthlyContribution: new FormControl<number | null>(300, [
      Validators.required,
      Validators.min(0),
      finiteNumber,
    ]),
    annualReturn: new FormControl<number | null>(4, [
      Validators.required,
      Validators.min(0),
      finiteNumber,
    ]),
    years: new FormControl<number | null>(20, [
      Validators.required,
      Validators.min(1),
      Validators.max(MAX_YEARS),
      finiteNumber,
      wholeNumber,
    ]),
  });
  protected readonly projection = signal<SavingsProjection | null>(null);
  protected readonly calculationError = signal<string | null>(null);

  constructor() {
    this.form.valueChanges
      .pipe(startWith(this.form.value), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.projection.set(null);
        this.calculationError.set(null);
        if (this.form.invalid) return;

        const { initialSavings, monthlyContribution, annualReturn, years } =
          this.form.getRawValue();
        if (
          initialSavings === null ||
          monthlyContribution === null ||
          annualReturn === null ||
          years === null
        )
          return;
        const result = projectSavings({ initialSavings, monthlyContribution, annualReturn, years });
        if (result.ok) {
          this.projection.set(result.projection);
        } else {
          this.calculationError.set(result.error);
        }
      });
  }
}
