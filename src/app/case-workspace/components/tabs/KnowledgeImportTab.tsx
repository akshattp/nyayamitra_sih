'use client';
import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, X, Database } from 'lucide-react';
import { toast } from 'sonner';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  status: 'uploading' | 'processing' | 'done' | 'error';
  progress: number;
  error?: string;
}

const existingDocs: { id: string; name: string; type: string; size: string; chunks: number; uploadedAt: string }[] = [
  { id: 'doc-001', name: 'FIR_0234_2026.pdf', type: 'PDF', size: '284 KB', chunks: 12, uploadedAt: '12/06/2026' },
  { id: 'doc-002', name: 'petition_sharma.pdf', type: 'PDF', size: '1.2 MB', chunks: 47, uploadedAt: '14/06/2026' },
  { id: 'doc-003', name: 'witness_statements.pdf', type: 'PDF', size: '892 KB', chunks: 38, uploadedAt: '14/06/2026' },
];

export default function KnowledgeImportTab() {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (newFiles: File[]) => {
    const allowedTypes = ['.pdf', '.docx', '.txt'];
    const maxSize = 25 * 1024 * 1024; // 25MB

    newFiles.forEach((file) => {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(ext)) {
        toast.error(`${file.name} — Unsupported file type`, {
          description: 'Only PDF, DOCX, and TXT files are supported',
        });
        return;
      }
      if (file.size > maxSize) {
        toast.error(`${file.name} — File too large`, {
          description: 'Maximum file size is 25 MB',
        });
        return;
      }

      const newFile: UploadedFile = {
        id: `upload-${Date.now()}-${file.name}`,
        name: file.name,
        size: `${(file.size / 1024).toFixed(0)} KB`,
        status: 'uploading',
        progress: 0,
      };
      setFiles((prev) => [...prev, newFile]);

      // Simulate local processing — IndexedDB storage (no upload to server)
      // Backend integration point: localDocumentStore.saveDocument + PDF.js processing
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === newFile.id ? { ...f, status: 'done', progress: 100 } : f
            )
          );
          toast.success(`${file.name} processed locally`, {
            description: 'Document stored in IndexedDB — never uploaded to server',
          });
        } else {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === newFile.id
                ? { ...f, progress, status: progress > 50 ? 'processing' : 'uploading' }
                : f
            )
          );
        }
      }, 200);
    });
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Knowledge Import</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Upload case documents for local processing. Files are stored in IndexedDB and never uploaded to any server.
        </p>
      </div>

      {/* Privacy notice */}
      <div className="rounded-xl p-3 flex items-center gap-3"
        style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.12)' }}>
        <Database size={14} className="text-success shrink-0" />
        <p className="text-xs text-success">
          🔒 Privacy-First: All documents are processed locally using PDF.js and stored in IndexedDB. No case files are transmitted to external servers.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragEnter={() => setDragActive(true)}
        onDragLeave={() => setDragActive(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
          dragActive
            ? 'border-primary bg-primary/5' :'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
        }`}
      >
        <Upload size={32} className={`mx-auto mb-3 ${dragActive ? 'text-primary' : 'text-muted-foreground'}`} />
        <p className="text-sm font-semibold text-foreground mb-1">
          {dragActive ? 'Drop files here' : 'Drag & drop case documents'}
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          PDF, DOCX, TXT — maximum 25 MB per file
        </p>
        <label className="btn-primary text-sm cursor-pointer">
          <FileText size={14} />
          Browse Files
          <input
            type="file"
            multiple
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={handleFileInput}
          />
        </label>
      </div>

      {/* Upload queue */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Upload Queue</h4>
          {files.map((file) => (
            <div key={file.id} className="glass-card p-3 flex items-center gap-3">
              <FileText size={16} className="text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-foreground truncate font-medium">{file.name}</span>
                  <span className="text-xs text-muted-foreground font-mono shrink-0 ml-2">{file.size}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${file.progress}%`,
                        background: file.status === 'done'
                          ? 'var(--success)'
                          : file.status === 'error' ?'var(--error)' :'linear-gradient(90deg, var(--primary), var(--accent))',
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground font-mono shrink-0 tabular-nums w-8">
                    {file.progress}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 capitalize">
                  {file.status === 'uploading' && 'Reading file locally...'}
                  {file.status === 'processing' && 'Extracting text chunks...'}
                  {file.status === 'done' && '✓ Stored in IndexedDB'}
                  {file.status === 'error' && file.error}
                </p>
              </div>
              {(file.status === 'done' || file.status === 'error') && (
                <button
                  onClick={() => removeFile(file.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                  aria-label="Remove file"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Existing documents */}
      <div>
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Existing Case Documents ({existingDocs.length})
        </h4>
        <div className="space-y-2">
          {existingDocs.map((doc) => (
            <div key={doc.id} className="glass-card p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'rgba(37,99,235,0.1)' }}>
                <FileText size={14} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                <p className="text-xs text-muted-foreground">
                  {doc.type} • {doc.size} • {doc.chunks} chunks • Imported {doc.uploadedAt}
                </p>
              </div>
              <CheckCircle2 size={15} className="text-success shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}