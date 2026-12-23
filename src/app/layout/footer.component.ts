import { Component } from '@angular/core';

/** The bottom of the example page: the copyright and the disclaimer. */
@Component({
  selector: 'pro-footer',
  styleUrl: './footer.component.scss',
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  public readonly currentYear: number = new Date().getFullYear();
}
