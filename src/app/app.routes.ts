import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'rce', pathMatch: 'full' },
  {
    path: 'rce',
    loadComponent: () => import('./features/rce/rce.component').then(m => m.RceComponent)
  },
  { path: '**', redirectTo: 'rce' }
];
