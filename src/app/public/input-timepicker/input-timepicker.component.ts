import { Component, InputSignal, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { provideLuxonDateAdapter } from '@angular/material-luxon-adapter';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTimepickerModule } from '@angular/material/timepicker';

import { DateTime } from 'luxon';

import { InputLoadingComponent } from 'src/app/public/input-loading/input-loading.component';
import { InputDirective } from 'src/app/public/input.directive';
import { DateTimePipe } from 'src/app/public/pipes';
import { InputAppearance } from 'src/app/public/types';

/** A field for a time of day, with a list to pick it from. */
@Component({
  selector: 'pro-input-timepicker[label]',
  templateUrl: './input-timepicker.component.html',
  imports: [
    DateTimePipe,
    InputLoadingComponent,
    MatFormFieldModule,
    MatInputModule,
    MatTimepickerModule,
    ReactiveFormsModule,
  ],
  providers: [provideLuxonDateAdapter()],
  styleUrl: './input-timepicker.component.scss',
})
export class InputTimepickerComponent extends InputDirective<DateTime> {
  /** The look of the Material form field. */
  public readonly appearance: InputSignal<InputAppearance> =
    input<InputAppearance>('outline');
  /**
   * The time between two choices in the list: seconds as a number, or a text
   * such as `30m`.
   */
  public readonly interval: InputSignal<null | number | string> = input<
    null | number | string
  >(null);
  /** The last time the list offers. */
  public readonly max: InputSignal<DateTime | undefined> = input<
    DateTime | undefined
  >();
  /** The first time the list offers. */
  public readonly min: InputSignal<DateTime | undefined> = input<
    DateTime | undefined
  >();
}
