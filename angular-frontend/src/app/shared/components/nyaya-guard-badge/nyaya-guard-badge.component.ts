import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Shield, ShieldCheck, ShieldX, ShieldAlert } from 'lucide-angular';

export type VerificationStatus = 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED' | 'REJECTED';

@Component({
  selector: 'app-nyaya-guard-badge',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <span [class]="config.className">
      <lucide-icon [img]="config.icon" [size]="iconSize"></lucide-icon>
      <span *ngIf="showLabel">{{ config.label }}</span>
    </span>
  `
})
export class NyayaGuardBadgeComponent {
  @Input() status: VerificationStatus = 'UNVERIFIED';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() showLabel: boolean = true;

  readonly Shield = Shield;
  readonly ShieldCheck = ShieldCheck;
  readonly ShieldAlert = ShieldAlert;
  readonly ShieldX = ShieldX;

  get config() {
    const configs: Record<VerificationStatus, { icon: any, label: string, className: string, dotColor: string }> = {
      VERIFIED: {
        icon: this.ShieldCheck,
        label: 'Verified',
        className: 'badge badge-success',
        dotColor: 'bg-success',
      },
      PARTIALLY_VERIFIED: {
        icon: this.ShieldAlert,
        label: 'Partial',
        className: 'badge badge-warning',
        dotColor: 'bg-warning',
      },
      UNVERIFIED: {
        icon: this.Shield,
        label: 'Unverified',
        className: 'badge badge-neutral',
        dotColor: 'bg-muted-foreground',
      },
      REJECTED: {
        icon: this.ShieldX,
        label: 'Rejected',
        className: 'badge badge-error',
        dotColor: 'bg-error',
      },
    };
    return configs[this.status];
  }

  get iconSize() {
    return this.size === 'sm' ? 10 : this.size === 'lg' ? 16 : 12;
  }
}
