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
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';

import { startWith } from 'rxjs';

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
    this.formControl.valueChanges
      .pipe(
        startWith(this.formControl.value),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((isChecked: boolean | null): void => {
        if (this.formControl.disabled) {
          return;
        }

        if (this.isRequired && !isChecked) {
          this.formControl.setErrors({ required: true }, { emitEvent: false });
          this.formControl.setValue(null, { emitEvent: false });
        } else if (this.isRequired && isChecked) {
          this.formControl.setErrors(null);
        }

        if (isChecked !== null) {
          this.change.emit(isChecked);
        }
      });
  }
}
