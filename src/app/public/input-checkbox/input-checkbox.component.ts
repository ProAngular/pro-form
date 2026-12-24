import {
  Component,
  DestroyRef,
  InputSignal,
  OnInit,
  OutputEmitterRef,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';

import { Observable, startWith, switchMap } from 'rxjs';

import { InputDirective } from 'src/app/public/input.directive';

/** A checkbox for a yes or no. */
@Component({
  selector: 'pro-input-checkbox[label]',
  templateUrl: './input-checkbox.component.html',
  imports: [
    FormsModule,
    MatCheckboxModule,
    MatFormFieldModule,
    ReactiveFormsModule,
  ],
  styleUrl: './input-checkbox.component.scss',
})
export class InputCheckboxComponent
  extends InputDirective<boolean | null>
  implements OnInit
{
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /** Tells the new state, and the one it starts with. */
  public readonly change: OutputEmitterRef<boolean> = output<boolean>();

  /** The side of the checkbox the label is on. */
  public readonly labelPosition: InputSignal<'after' | 'before'> = input<
    'after' | 'before'
  >('after');

  public ngOnInit(): void {
    this.controlChanges
      .pipe(
        switchMap(
          (control: FormControl<boolean | null>): Observable<boolean | null> =>
            control.valueChanges.pipe(startWith(control.value)),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((isChecked: boolean | null): void => {
        if (this.formControl.disabled) {
          return;
        }

        // `Validators.required` takes `false` for an answer, but not `null`.
        if (this.isRequired && !isChecked) {
          this.formControl.setValue(null, { emitEvent: false });
        }

        if (isChecked !== null) {
          this.change.emit(isChecked);
        }
      });
  }
}
