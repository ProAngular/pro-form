import {
  Component,
  DestroyRef,
  OnInit,
  OutputEmitterRef,
  inject,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { startWith } from 'rxjs';

import { InputDirective } from 'src/app/public/input.directive';

/** A switch that is on or off. */
@Component({
  selector: 'pro-input-toggle[label]',
  templateUrl: './input-toggle.component.html',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatSlideToggleModule,
    ReactiveFormsModule,
  ],
  styleUrl: './input-toggle.component.scss',
})
export class InputToggleComponent
  extends InputDirective<boolean | null>
  implements OnInit
{
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /** Tells the new state, and the one it starts with. */
  public readonly change: OutputEmitterRef<boolean> = output<boolean>();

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
