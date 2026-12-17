import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

/** Every page is a lazy-loaded standalone component. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'documents' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'documents',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/documents/documents.component').then((m) => m.DocumentsComponent)
  },
  {
    path: 'compare',
    loadComponent: () =>
      import('./features/compare/compare.component').then((m) => m.CompareComponent)
  },
  { path: '**', redirectTo: 'documents' }
];
