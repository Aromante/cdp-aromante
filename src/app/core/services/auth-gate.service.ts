import { Injectable } from '@angular/core';

export type AppZone = 'tiktok' | 'pos' | 'cdp';

const ZONE_PINS: Record<AppZone, string> = {
  tiktok: '3142',
  pos: '1324',
  cdp: 'MamaCoco666',
};

const STORAGE_KEY = 'cdp_auth_zones';

@Injectable({ providedIn: 'root' })
export class AuthGateService {
  private unlocked = new Set<AppZone>();

  constructor() {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) JSON.parse(stored).forEach((z: AppZone) => this.unlocked.add(z));
    } catch { /* ignore */ }
  }

  isUnlocked(zone: AppZone): boolean {
    return this.unlocked.has(zone);
  }

  tryUnlock(zone: AppZone, input: string): boolean {
    if (input === ZONE_PINS[zone]) {
      this.unlocked.add(zone);
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...this.unlocked]));
      } catch { /* ignore */ }
      return true;
    }
    return false;
  }

  lock(zone: AppZone) {
    this.unlocked.delete(zone);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...this.unlocked]));
    } catch { /* ignore */ }
  }
}
