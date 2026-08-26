import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Shield, FileSearch, CheckCircle2, Scale } from 'lucide-angular';

@Component({
  selector: 'app-auth-brand-panel',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './auth-brand-panel.component.html',
  styleUrl: './auth-brand-panel.component.css'
})
export class AuthBrandPanelComponent {
  @Input() titleLines: string[] = ['Research Law.', 'Verify Citations.', 'Win Cases.'];
  @Input() subtitle: string = "India's first AI copilot built for advocates \u2014 with NyayaGuard citation verification and privacy-first local document storage.";
  
  @Input() stats = [
    { value: '12,400+', label: 'Cases Analysed' },
    { value: '94.7%', label: 'Citation Accuracy' },
    { value: '24 Courts', label: 'Covered' },
  ];

  @Input() features = [
    { icon: FileSearch, text: 'AI-powered fact extraction from case documents' },
    { icon: Scale, text: 'Applicable statute identification across IPC, CrPC, CPC' },
    { icon: Shield, text: 'NyayaGuard 4-stage citation verification' },
    { icon: CheckCircle2, text: 'Court-ready legal research reports in minutes' },
  ];
  
  readonly Shield = Shield;
  readonly FileSearch = FileSearch;
  readonly CheckCircle2 = CheckCircle2;
  readonly Scale = Scale;
}
