import { Component } from '@angular/core';

// The build keeps only what is named here, so the rest of the file never
// reaches the browser.
import { version } from 'package.json';

const FIRST_YEAR: number = 2022;

/** The bottom of the example page: the copyright, version and disclaimer. */
@Component({
  selector: 'pro-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  private readonly currentYear: number = new Date().getFullYear();

  protected readonly version: string = version;

  protected readonly years: string =
    this.currentYear > FIRST_YEAR
      ? `${FIRST_YEAR} - ${this.currentYear}`
      : `${FIRST_YEAR}`;
}
