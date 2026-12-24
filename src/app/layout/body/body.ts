import { Component } from '@angular/core';

/** The part of the example page between the header and the footer. */
@Component({
  selector: 'pro-body',
  styleUrl: './body.scss',
  template: '<ng-content />',
})
export class Body {}
