import { DateTime } from 'luxon';

import { DateTimePipe } from './date-time.pipe';

describe('DateTimePipe', (): void => {
  const pipe: DateTimePipe = new DateTimePipe();

  beforeEach((): void => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0));
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('formats with MM/dd/yyyy by default', (): void => {
    expect(pipe.transform(DateTime.local(2025, 1, 5))).toBe('01/05/2025');
  });

  it('formats with a given format', (): void => {
    const value: DateTime = DateTime.local(2025, 1, 5, 13, 30);
    expect(pipe.transform(value, 'MM/dd/yyyy, hh:mm a')).toBe(
      '01/05/2025, 01:30 PM',
    );
  });

  it('returns an empty string for empty and non DateTime values', (): void => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('2025-01-05')).toBe('');
    expect(pipe.transform(new Date())).toBe('');
  });

  describe('relative-date', (): void => {
    it('says Today for the last 24 hours', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 15, 11, 0);
      expect(pipe.transform(value, 'relative-date')).toBe('Today');
    });

    it('says Yesterday between 24 and 48 hours ago', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 13, 18, 0);
      expect(pipe.transform(value, 'relative-date')).toBe('Yesterday');
    });

    it('uses a relative phrase up to a week ago', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 11, 12, 0);
      expect(pipe.transform(value, 'relative-date')).toBe('4 days ago');
    });

    it('falls back to the full date after a week', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 1, 12, 0);
      expect(pipe.transform(value, 'relative-date')).toBe('06/01/2025');
    });

    it.each([
      [DateTime.local(2025, 6, 15, 23, 0), 'Today'],
      [DateTime.local(2025, 6, 16, 8, 0), 'in 20 hours'],
      [DateTime.local(2025, 6, 19, 12, 0), 'in 4 days'],
      [DateTime.local(2025, 8, 15, 12, 0), '08/15/2025'],
    ])(
      'does not call every time in the future Today: %s',
      (value: DateTime, expected: string): void => {
        expect(pipe.transform(value, 'relative-date')).toBe(expected);
      },
    );

    it('throws for an invalid DateTime', (): void => {
      expect((): void => {
        pipe.transform(DateTime.invalid('bad'), 'relative-date');
      }).toThrow('There was an issue converting the datetime object');
    });
  });

  describe('relative-datetime', (): void => {
    it('adds the time to the relative date', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 15, 11, 0);
      expect(pipe.transform(value, 'relative-datetime')).toBe(
        'Today, 11:00 AM',
      );
    });

    it('adds the time to a full date', (): void => {
      const value: DateTime = DateTime.local(2025, 6, 1, 15, 45);
      expect(pipe.transform(value, 'relative-datetime')).toBe(
        '06/01/2025, 3:45 PM',
      );
    });
  });
});
