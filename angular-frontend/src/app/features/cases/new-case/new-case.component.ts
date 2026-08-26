import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, UploadCloud, ArrowLeft, Building, User, FileText, CheckCircle2, Loader2, Play } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-new-case',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LucideAngularModule],
  templateUrl: './new-case.component.html',
  styleUrls: ['./new-case.component.css']
})
export class NewCaseComponent {
  api = inject(ApiService);
  router = inject(Router);

  icons = { UploadCloud, ArrowLeft, Building, User, FileText, CheckCircle2, Loader2, Play };

  file: File | null = null;
  isProcessing = false;
  caseId = `CASE-${Date.now().toString().slice(-6)}`;

  onFileSelected(event: any) {
    if (event.target.files && event.target.files[0]) {
      this.file = event.target.files[0];
    }
  }

  removeFile() {
    this.file = null;
  }

  async startAnalysis() {
    if (!this.file) {
      alert('Please upload the initial plaint/document first.');
      return;
    }

    this.isProcessing = true;

    this.api.uploadAndAnalyze(this.caseId, this.file).subscribe({
      next: () => {
        alert('Document uploaded and OCR processing initiated.');
        // Verify we route to the absolute `/workspace/cases/workspace/id` path!
        this.router.navigate(['/workspace/cases/workspace', this.caseId]);
      },
      error: (e) => {
        this.isProcessing = false;
        alert(e.message || 'Error uploading file');
      }
    });
  }

  goBack() {
    window.history.back();
  }
}
