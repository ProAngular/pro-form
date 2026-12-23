import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** The bar that stays at the top of the example page. */
@Component({
  selector: 'pro-header',
  imports: [MatToolbarModule],
  styleUrl: './header.component.scss',
  templateUrl: './header.component.html',
})
export class HeaderComponent {}
