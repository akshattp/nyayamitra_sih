'use client';
import React from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Folder, FileText, UploadCloud, MoreVertical, Search, Filter } from 'lucide-react';

const folders = [
  { name: 'Constitutional Law', files: 124, size: '4.2 GB' },
  { name: 'Criminal Penal Code', files: 89, size: '1.8 GB' },
  { name: 'Corporate Policies', files: 45, size: '840 MB' },
  { name: 'Firm Templates', files: 21, size: '150 MB' },
];

const recentFiles = [
  { name: 'Supreme_Court_Guidelines_2026.pdf', type: 'PDF', size: '2.4 MB', date: 'Today' },
  { name: 'Employment_Contract_Template.docx', type: 'DOCX', size: '1.1 MB', date: 'Yesterday' },
  { name: 'Evidence_Act_Amended.pdf', type: 'PDF', size: '5.6 MB', date: '14 Aug 2026' },
];

export default function KnowledgeBaseContent() {
  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
        >
        <div>
          <h1 className="text-lg font-bold text-foreground">Knowledge Base</h1>
          <p className="text-xs text-muted-foreground">Manage organizational documents, templates, and laws</p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button className="btn-primary text-sm py-2 px-4 gap-2">
            <UploadCloud size={14} />
            Upload File
          </button>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-xl mx-auto">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search files..."
                className="input-field pl-9 py-2 text-sm w-64"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>
            <button className="btn-ghost py-2 text-sm gap-2">
              <Filter size={14} />
              Filter
            </button>
          </div>
          <div className="flex text-sm text-muted-foreground font-medium">
            Storage: <span className="text-foreground ml-1">7.0 GB</span> / 50 GB
          </div>
        </div>

        {/* Folders */}
        <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Folders</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {folders.map((folder, i) => (
            <div key={i} className="glass-panel p-4 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex justify-between items-start mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Folder size={20} fill="currentColor" className="opacity-80" />
                </div>
                <button className="text-muted-foreground hover:text-foreground">
                  <MoreVertical size={16} />
                </button>
              </div>
              <h3 className="text-sm font-bold text-foreground truncate">{folder.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{folder.files} files • {folder.size}</p>
            </div>
          ))}
        </div>

        {/* Recent Files Table */}
        <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Recent Files</h2>
        <div className="glass-panel rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
          <table className="w-full text-left">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <th className="px-5 py-3 text-2xs font-semibold text-muted-foreground uppercase tracking-widest w-1/2">Name</th>
                <th className="px-5 py-3 text-2xs font-semibold text-muted-foreground uppercase tracking-widest">Type</th>
                <th className="px-5 py-3 text-2xs font-semibold text-muted-foreground uppercase tracking-widest">Size</th>
                <th className="px-5 py-3 text-2xs font-semibold text-muted-foreground uppercase tracking-widest">Modified</th>
                <th className="px-5 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {recentFiles.map((file, i) => (
                <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.025] transition-colors">
                  <td className="px-5 py-3 flex items-center gap-3">
                    <FileText size={16} className="text-muted-foreground shrink-0" />
                    <span className="text-sm font-medium text-foreground truncate">{file.name}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="badge badge-neutral text-2xs">{file.type}</span>
                  </td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{file.size}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{file.date}</td>
                  <td className="px-5 py-3">
                    <button className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-foreground/10 transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
