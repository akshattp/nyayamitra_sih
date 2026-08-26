import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
    selector: 'app-settings-page', standalone: true, imports: [CommonModule],
    template: `<div class="p-8">
               <h1 class="text-3xl font-bold text-foreground mb-8">Firm Settings</h1>
               <div class="glass-card-elevated p-6 max-w-2xl">
                 <h2 class="text-xl font-bold mb-4">Firm Profile</h2>
                 <div *ngIf="profile" class="space-y-4">
                   <div><p class="text-sm text-muted-foreground">Firm Name</p><p class="font-medium">{{ profile.firm_name }}</p></div>
                   <div><p class="text-sm text-muted-foreground">Firm Code (for new lawyers)</p><p class="font-mono text-lg font-bold text-[var(--primary)]">{{ profile.firm_code }}</p></div>
                   <div><p class="text-sm text-muted-foreground">Admin Email</p><p class="font-medium">{{ profile.email }}</p></div>
                 </div>
               </div>
             </div>`
})
export class SettingsPageComponent implements OnInit {
    api = inject(LawFirmApiService); auth = inject(AuthService);
    profile: any = null;
    ngOnInit() {
        this.api.getUserProfile().subscribe(p => {
            if (p.firm_id) this.api.getFirmProfile(p.firm_id).subscribe(firm => this.profile = firm);
        });
    }
}
