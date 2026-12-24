import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ExampleForm } from 'src/app/components';

import { Body, Footer, Header } from 'src/app/layout';

/** The page that shows the example form. */
@Component({
  imports: [Body, ExampleForm, Footer, Header, RouterOutlet],
  selector: 'pro-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
