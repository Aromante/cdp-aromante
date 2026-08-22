import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AppZone, AuthGateService } from '../services/auth-gate.service';

export function zoneGuard(zone: AppZone): CanActivateFn {
  return (_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const auth = inject(AuthGateService);
    const router = inject(Router);
    if (auth.isUnlocked(zone)) return true;
    return router.createUrlTree(['/lock'], { queryParams: { zone, next: state.url } });
  };
}
