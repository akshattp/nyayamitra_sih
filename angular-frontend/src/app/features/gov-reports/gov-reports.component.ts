import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, FileText, Bell, Users, Shield, MapPin, Download, Plus, Trash2, Check, ChevronDown } from 'lucide-angular';

interface RbacUser {
  id: string;
  name: string;
  email: string;
  court: string;
  role: 'judge' | 'registrar' | 'ministry_admin';
}

const initialRbacUsers: RbacUser[] = [
  { id: 'u-001', name: 'Justice A.K. Sharma', email: 'aksharma@delhihc.gov.in', court: 'Delhi High Court', role: 'judge' },
  { id: 'u-002', name: 'Registrar P. Nair', email: 'pnair@bombayhc.gov.in', court: 'Bombay High Court', role: 'registrar' },
  { id: 'u-003', name: 'Justice R. Venkatesh', email: 'rvenkatesh@madrashc.gov.in', court: 'Madras High Court', role: 'judge' },
  { id: 'u-004', name: 'Adm. S. Banerjee', email: 'sbanerjee@doj.gov.in', court: 'Ministry of Law & Justice', role: 'ministry_admin' },
  { id: 'u-005', name: 'Justice M. Reddy', email: 'mreddy@tshc.gov.in', court: 'Telangana High Court', role: 'judge' },
  { id: 'u-006', name: 'Registrar K. Patel', email: 'kpatel@gujarathc.gov.in', court: 'Gujarat High Court', role: 'registrar' },
];

const allIndianJurisdictions = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
  'Andaman & Nicobar', 'Dadra & Nagar Haveli', 'Lakshadweep',
];

@Component({
  selector: 'app-gov-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './gov-reports.component.html',
  styleUrls: ['./gov-reports.component.css']
})
export class GovReportsComponent implements OnInit {
  icons: Record<string, any> = { FileText, Bell, Users, Shield, MapPin, Download, Plus, Trash2, Check, ChevronDown };

  // Section 1 — Export Reports
  reportType = 'ministry_briefing';
  dateFrom = '2026-01-01';
  dateTo = '2026-08-21';
  reportScope = 'All India';
  generating = false;
  generated = false;

  // Section 2 — Alert Threshold
  threshold = 15;
  emailAlert = true;
  inAppAlert = true;
  alertSaved = false;

  // Section 3 — RBAC
  rbacUsers = [...initialRbacUsers];

  // Section 5 — Pilot Scope
  pilotJurisdictions = [
    'Delhi', 'Maharashtra', 'Tamil Nadu', 'Karnataka', 'Telangana',
    'Gujarat', 'West Bengal', 'Uttar Pradesh',
  ];
  addingJurisdiction = '';
  allJurisdictions = allIndianJurisdictions;

  ngOnInit(): void {}

  async handleGenerateReport() {
    this.generating = true;
    this.generated = false;
    await new Promise(r => setTimeout(r, 1600));
    this.generating = false;
    this.generated = true;
  }

  async handleSaveAlerts() {
    await new Promise(r => setTimeout(r, 400));
    this.alertSaved = true;
    setTimeout(() => this.alertSaved = false, 2500);
  }

  handleRoleChange(userId: string, newRole: string) {
    this.rbacUsers = this.rbacUsers.map(u => u.id === userId ? { ...u, role: newRole as any } : u);
  }

  handleAddJurisdiction() {
    if (this.addingJurisdiction && !this.pilotJurisdictions.includes(this.addingJurisdiction)) {
      this.pilotJurisdictions = [...this.pilotJurisdictions, this.addingJurisdiction].sort();
      this.addingJurisdiction = '';
    }
  }

  handleRemoveJurisdiction(j: string) {
    this.pilotJurisdictions = this.pilotJurisdictions.filter(x => x !== j);
  }

  get availableToAdd() {
    return this.allJurisdictions.filter(j => !this.pilotJurisdictions.includes(j));
  }

  toggleEmailAlert() {
    this.emailAlert = !this.emailAlert;
  }

  toggleInAppAlert() {
    this.inAppAlert = !this.inAppAlert;
  }
}
