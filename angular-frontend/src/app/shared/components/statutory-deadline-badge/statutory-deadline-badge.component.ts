import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Clock, AlertTriangle, AlertOctagon, CheckCircle2, Info } from 'lucide-angular';
import { StatutoryDeadline } from '../../../core/models/models';

@Component({
  selector: 'app-statutory-deadline-badge',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './statutory-deadline-badge.component.html'
})
export class StatutoryDeadlineBadgeComponent {
  @Input() deadline!: StatutoryDeadline;
  @Input() compact: boolean = false;

  showTooltip = false;

  readonly Clock = Clock;
  readonly AlertTriangle = AlertTriangle;
  readonly AlertOctagon = AlertOctagon;
  readonly CheckCircle2 = CheckCircle2;
  readonly Info = Info;

  Math = Math;

  get isCompliant() { return this.deadline.status === 'compliant'; }
  get isApproaching() { return this.deadline.status === 'approaching'; }
  get isCondonable() { return this.deadline.status === 'condonable'; }
  get isBreached() { return this.deadline.status === 'breached'; }

  get bgClass() {
    if (this.isApproaching || this.isCondonable) {
      return 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/30';
    } else if (this.isBreached) {
      return 'bg-[#7A1C1C]/10 text-[#7A1C1C] border-[#7A1C1C]/40';
    }
    return 'bg-[#137333]/10 text-[#137333] border-[#137333]/30';
  }

  get icon() {
    if (this.isApproaching) return this.Clock;
    if (this.isCondonable) return this.AlertTriangle;
    if (this.isBreached) return this.AlertOctagon;
    return this.CheckCircle2;
  }

  get iconColor() {
    if (this.isApproaching || this.isCondonable) return 'text-[#B45309]';
    if (this.isBreached) return 'text-[#7A1C1C]';
    return 'text-[#137333]';
  }

  get labelText() {
    if (this.isApproaching) return 'APPROACHING DEADLINE';
    if (this.isCondonable) return 'CONDONABLE ZONE';
    if (this.isBreached) return 'STATUTORY BAR / FORFEITURE';
    return 'COMPLIANT';
  }

  get formattedRule() {
    return this.deadline.ruleType.replace('ORDER_', 'O.').replace('_RULE_', ' R.');
  }

  formatDate(dateStr: string) {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-GB');
  }
}
