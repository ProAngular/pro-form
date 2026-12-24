import {
  Component,
  DestroyRef,
  InputSignal,
  InputSignalWithTransform,
  OnInit,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { interval } from 'rxjs';

import { InputAppearance } from 'src/app/public/types';

/** Stands in for an input that has no form control yet. */
@Component({
  selector: 'pro-input-loading',
  templateUrl: './input-loading.component.html',
  imports: [MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  styleUrl: './input-loading.component.scss',
  host: {
    '[class.hide-hint]': 'hideHint()',
  },
})
export class InputLoadingComponent implements OnInit {
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /** The look of the Material form field. */
  public readonly appearance: InputSignal<InputAppearance> =
    input<InputAppearance>('outline');
  /** Hides the hint. */
  public readonly hideHint: InputSignalWithTransform<boolean, unknown> = input(
    false,
    { transform: booleanAttribute },
  );
  /** Help that shows below the input. */
  public readonly hint: InputSignal<string | undefined> = input<
    string | undefined
  >();
  /** The label of the input that is loading. */
  public readonly label: InputSignal<string | undefined> = input<
    string | undefined
  >();

  protected readonly formControl: FormControl<null | string> = new FormControl<
    null | string
  >(null);
  protected loadingText: string = 'Loading';

  public ngOnInit(): void {
    this.formControl.disable();

    interval(500)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((): void => {
        this.loadingText = this.getNextLoadingText();
        this.formControl.setValue(this.loadingText);
      });
  }

  /** Adds a dot to the text, and starts over after the third one. */
  private getNextLoadingText(): string {
    const label: string | undefined = this.label();
    const text: string = label ? `Loading "${label}"` : 'Loading';

    if (this.loadingText === 'Loading') {
      return `${text}.`;
    }

    return this.loadingText.endsWith('...') ? text : `${this.loadingText}.`;
  }
}
