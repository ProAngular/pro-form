import { Component, InputSignal, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { provideLuxonDateAdapter } from '@angular/material-luxon-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { DateTime } from 'luxon';

import { InputLoadingComponent } from 'src/app/public/input-loading/input-loading.component';
import { InputDirective } from 'src/app/public/input.directive';
import { DateTimePipe } from 'src/app/public/pipes';
import { InputAppearance } from 'src/app/public/types';

/** A field for a date, with a calendar to pick it from. */
@Component({
  selector: 'pro-input-datepicker[label]',
  templateUrl: './input-datepicker.component.html',
  imports: [
    DateTimePipe,
    InputLoadingComponent,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
  providers: [provideLuxonDateAdapter()],
  styleUrl: './input-datepicker.component.scss',
})
export class InputDatepickerComponent extends InputDirective<DateTime> {
  /** The look of the Material form field. */
  public readonly appearance: InputSignal<InputAppearance> =
    input<InputAppearance>('outline');
  /** The last date the calendar offers. */
  public readonly max: InputSignal<DateTime | undefined> = input<
    DateTime | undefined
  >();
  /** The first date the calendar offers. */
  public readonly min: InputSignal<DateTime | undefined> = input<
    DateTime | undefined
  >();
}
