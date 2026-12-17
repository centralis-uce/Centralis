import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <nav>
        <a routerLink="/documents" routerLinkActive="active">Documents</a>
        <a routerLink="/compare" routerLinkActive="active">Angular vs React</a>
      </nav>
      @if (auth.isAuthenticated()) {
        <span>{{ auth.userName() }}</span>
        <button type="button" (click)="logout()">Sign out</button>
      } @else {
        <a routerLink="/login">Sign in</a>
      }
    </header>
    <main><router-outlet /></main>
  `,
  styles: [
    `
      header { display: flex; gap: 16px; align-items: center; padding: 12px 24px; border-bottom: 1px solid #d9d4c7; }
      nav { display: flex; gap: 16px; flex: 1; }
      a { color: #b4502a; text-decoration: none; font-weight: 600; }
      a.active { text-decoration: underline; }
      main { max-width: 760px; margin: 24px auto; padding: 0 16px; font-family: system-ui, sans-serif; }
    `
  ]
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
