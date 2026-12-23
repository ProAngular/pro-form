/** How much each of red, green and blue adds to the brightness of a color. */
const CHANNEL_WEIGHTS: number[] = [0.2126, 0.7152, 0.0722];

/** Returns the relative luminance of a color, as WCAG defines it. */
function getLuminance(color: string): number {
  const digits: string =
    color.length === 4 ? color.replaceAll(/[\da-f]/gi, '$&$&') : color;

  return CHANNEL_WEIGHTS.reduce(
    (sum: number, weight: number, index: number): number => {
      const start: number = 1 + index * 2;
      const value: number =
        Number.parseInt(digits.slice(start, start + 2), 16) / 255;

      return (
        sum +
        weight *
          (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
      );
    },
    0,
  );
}

/** Returns the WCAG contrast ratio of two hex colors, from 1 to 21. */
export function getContrast(first: string, second: string): number {
  const luminances: number[] = [getLuminance(first), getLuminance(second)];

  return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05);
}
