import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** The bar that stays at the top of the example page. */
@Component({
  imports: [MatToolbarModule],
  selector: 'pro-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {}
