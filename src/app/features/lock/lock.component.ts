import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppZone, AuthGateService } from '../../core/services/auth-gate.service';

@Component({
  selector: 'app-lock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lock.component.html',
  styleUrl: './lock.component.scss'
})
export class LockComponent {
  zone: AppZone = 'cdp';
  next = '/overview';
  input = '';
  error = false;
  isPin = false;

  readonly zoneLabels: Record<AppZone, string> = {
    tiktok: 'TikTok P&L',
    pos: 'POS',
    cdp: 'CDP Aromante',
  };

  constructor(
    private auth: AuthGateService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const params = this.route.snapshot.queryParams;
    this.zone = (params['zone'] as AppZone) || 'cdp';
    this.next = params['next'] || '/overview';
    this.isPin = this.zone === 'tiktok' || this.zone === 'pos';
  }

  submit() {
    if (this.auth.tryUnlock(this.zone, this.input)) {
      this.router.navigateByUrl(this.next);
    } else {
      this.error = true;
      this.input = '';
      setTimeout(() => this.error = false, 1500);
    }
  }

  onPinKey(digit: string) {
    if (this.input.length < 6) {
      this.input += digit;
    }
  }

  onPinBackspace() {
    this.input = this.input.slice(0, -1);
  }
}
