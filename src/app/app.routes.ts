import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  {
    path: 'overview',
    loadComponent: () => import('./features/overview/overview.component').then(m => m.OverviewComponent)
  },
  {
    path: 'segments',
    loadComponent: () => import('./features/segments/segments.component').then(m => m.SegmentsComponent)
  },
  {
    path: 'rce',
    loadComponent: () => import('./features/rce/rce.component').then(m => m.RceComponent)
  },
  {
    path: 'audience',
    loadComponent: () => import('./features/audience/audience.component').then(m => m.AudienceComponent)
  }
];
