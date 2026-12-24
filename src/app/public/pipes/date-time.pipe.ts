import { Pipe, PipeTransform } from '@angular/core';

import { DateTime } from 'luxon';

import { DateTimeFormat } from 'src/app/public/types';

/**
 * Formats a Luxon `DateTime`, also relative to now. Any other value becomes an
 * empty string.
 */
@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  private readonly defaultFormat: DateTimeFormat = 'MM/dd/yyyy';

  /** Transform DateTime object into a readable string. */
  public transform(
    value: unknown,
    format: DateTimeFormat = this.defaultFormat,
  ): string {
    if (!DateTime.isDateTime(value)) {
      return '';
    }

    if (format === 'relative-date') {
      return this.getRelativeDate(value);
    } else if (format === 'relative-datetime') {
      return this.getRelativeDateTime(value);
    }

    return value.toFormat(format);
  }

  private getRelativeDate(value: DateTime): string {
    const relativeTime: null | string = value.toRelative();
    if (!relativeTime) {
      throw new Error(
        `There was an issue converting the datetime object "${value.toString()}" to a relative time.`,
      );
    }

    const now: DateTime = DateTime.local();
    const hoursDiff: number = now.diff(value).as('hours');
    const isLaterDay: boolean = hoursDiff < 0 && !value.hasSame(now, 'day');

    if (Math.abs(hoursDiff) > 168) {
      return value.toFormat(this.defaultFormat);
    } else if (isLaterDay) {
      return relativeTime;
    } else if (hoursDiff < 24) {
      return 'Today';
    } else if (hoursDiff < 48) {
      return 'Yesterday';
    }

    return relativeTime;
  }

  private getRelativeDateTime(value: DateTime): string {
    return `${this.getRelativeDate(value)}, ${value.toFormat('h:mm a')}`;
  }
}
