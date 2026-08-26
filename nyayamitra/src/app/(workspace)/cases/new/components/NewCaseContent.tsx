'use client';
import React from 'react';
import { UploadCloud, Save, ArrowLeft, Building, User, FileText, CheckCircle2, Loader2, Play } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { uploadAndAnalyze } from '@/services/api';

export default function NewCaseContent() {
  const router = useRouter();
  const [file, setFile] = React.useState<File | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [loadingMessage, setLoadingMessage] = React.useState('Starting Pipeline...');
  const [caseId] = React.useState(`CASE-${Date.now().toString().slice(-6)}`);

  React.useEffect(() => {
    if (!isProcessing) return;
    const messages = [
      'Scanning legal document...',
      'Extracting parties and dates...',
      'Synthesizing case facts...',
      'Identifying legal issues...',
      'Locating applicable statutes...',
      'Evaluating case priority...',
      'Waiting on LLM rate limits...'
    ];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setLoadingMessage(messages[i]);
    }, 5000);
    return () => clearInterval(interval);
  }, [isProcessing]);

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between"
        style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 -ml-2 rounded-lg hover:bg-white/5 text-muted-foreground transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Create New Case</h1>
            <p className="text-xs text-muted-foreground">Draft a new matter and initialize NyayaGuard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="btn-ghost text-sm py-2 px-4">
            Cancel
          </button>
          <button
            onClick={async () => {
              if (!file) {
                toast.error('Missing Document', { description: 'Please upload the initial plaint/document first.' });
                return;
              }
              setIsProcessing(true);
              setLoadingMessage('Optimizing text payload...');
              try {
                const res = await uploadAndAnalyze(caseId, file);
                toast.success('Analysis Started', { description: 'Document uploaded and OCR processing initiated.' });
                router.push(`/case-workspace?caseId=${caseId}`);
              } catch (e: any) {
                setIsProcessing(false);
                setLoadingMessage('Starting Pipeline...');
                toast.error('Upload Failed', { description: e.message || 'Error uploading file' });
              }
            }}
            disabled={isProcessing}
            className="btn-primary text-sm py-2 px-4 gap-2 disabled:opacity-50 min-w-[200px] justify-center"
          >
            {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {isProcessing ? loadingMessage : 'Start Analysis'}
          </button>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-4xl mx-auto">
        <form className="space-y-6">
          {/* Section 1 */}
          <div className="glass-panel p-6 rounded-xl" style={{ border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-4 text-foreground">
              <FileText size={18} className="text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">Case Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Case Title *</label>
                <input type="text" className="input-field w-full py-2.5" placeholder="e.g. State vs. John Doe" />
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Case Number *</label>
                <input type="number" min="1" className="input-field w-full py-2.5" placeholder="Numeric format (e.g. 123456)" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Category *</label>
                <select className="input-field w-full py-2.5 appearance-none text-sm text-foreground">
                  <option>Criminal</option>
                  <option>Civil</option>
                  <option>Corporate</option>
                  <option>Family</option>
                  <option>Intellectual Property</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Court</label>
                <input type="text" className="input-field w-full py-2.5" placeholder="e.g. Supreme Court of India" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Description / Notes</label>
                <textarea className="input-field w-full py-3 h-24 resize-none" placeholder="Brief summary of the case..." />
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="glass-panel p-6 rounded-xl" style={{ border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 mb-4 text-foreground">
              <User size={18} className="text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">Client Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Client Name *</label>
                <input type="text" className="input-field w-full py-2.5" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Client Email</label>
                <input type="email" className="input-field w-full py-2.5" placeholder="john@example.com" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Company / Organization</label>
                <div className="relative">
                  <Building size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input type="text" className="input-field pl-9 w-full py-2.5" placeholder="Acme Corp" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="glass-panel p-6 rounded-xl" style={{ border: '1px solid var(--border)' }}>
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4">Initial Documents</h2>

            {!file ? (
              <label className="border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-8 flex flex-col items-center justify-center text-center bg-[var(--input)] hover:bg-[var(--secondary)] transition-colors cursor-pointer group">
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
                  }}
                />
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-3">
                  <UploadCloud size={24} />
                </div>
                <h3 className="text-sm font-medium text-foreground mb-1">Click to upload or drag & drop</h3>
                <p className="text-xs text-muted-foreground">PDF, DOCX, or TXT</p>
              </label>
            ) : (
              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-success" size={20} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">Ready for OCR & Analysis</p>
                  </div>
                </div>
                <button type="button" onClick={() => setFile(null)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
