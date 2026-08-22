import { Routes } from '@angular/router';
import { zoneGuard } from './core/guards/zone.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  {
    path: 'lock',
    loadComponent: () => import('./features/lock/lock.component').then(m => m.LockComponent)
  },
  {
    path: 'overview',
    canActivate: [zoneGuard('cdp')],
    loadComponent: () => import('./features/overview/overview.component').then(m => m.OverviewComponent)
  },
  {
    path: 'segments',
    canActivate: [zoneGuard('cdp')],
    loadComponent: () => import('./features/segments/segments.component').then(m => m.SegmentsComponent)
  },
  {
    path: 'rce',
    canActivate: [zoneGuard('cdp')],
    loadComponent: () => import('./features/rce/rce.component').then(m => m.RceComponent)
  },
  {
    path: 'audience',
    canActivate: [zoneGuard('cdp')],
    loadComponent: () => import('./features/audience/audience.component').then(m => m.AudienceComponent)
  }
];
