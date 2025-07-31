import { Component, signal, OnInit } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

export type ModelerMode = 'bpmn' | 'dmn';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly currentMode = signal<ModelerMode>('bpmn');

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Listen to route changes to update current mode
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        if (url.includes('/dmn')) {
          this.currentMode.set('dmn');
        } else {
          this.currentMode.set('bpmn');
        }
      });

    // Set initial mode based on current URL
    const currentUrl = this.router.url;
    if (currentUrl.includes('/dmn')) {
      this.currentMode.set('dmn');
    } else {
      this.currentMode.set('bpmn');
    }
  }

  switchMode(mode: ModelerMode): void {
    this.currentMode.set(mode);
    this.router.navigate([mode]);
  }
}
