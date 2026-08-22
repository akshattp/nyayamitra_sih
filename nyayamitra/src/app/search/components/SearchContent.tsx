'use client';
import React, { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Search, FileText, Scale, BookOpen } from 'lucide-react';

const categories = ['All', 'Cases', 'Precedents', 'Laws', 'Documents'];

const mockResults = [
  { id: 1, type: 'Case', title: 'State vs. John Doe (2024)', description: 'Criminal appeal regarding evidence admissibility under section 27 of the Indian Evidence Act.', date: '12 Aug 2026', icon: FileText },
  { id: 2, type: 'Precedent', title: 'Kesavananda Bharati v. State of Kerala', description: 'Landmark decision outlining the basic structure doctrine of the Constitution.', date: '24 Apr 1973', icon: Scale },
  { id: 3, type: 'Law', title: 'Indian Penal Code, Section 420', description: 'Cheating and dishonestly inducing delivery of property. Whoever cheats and thereby dishonestly induces the person deceived...', date: '1860', icon: BookOpen },
];

export default function SearchContent() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
        >
        <div>
          <h1 className="text-lg font-bold text-foreground">Global Search</h1>
          <p className="text-xs text-muted-foreground">Search across all your cases, documents, and the legal knowledge base</p>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-5xl mx-auto">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-full max-w-2xl mb-6">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
            <input
              type="text"
              placeholder="Search cases, laws, precedents, or documents..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 pr-4 py-4 text-base w-full rounded-2xl outline-none transition-all placeholder:text-muted-foreground"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary py-1.5 px-4 text-sm rounded-xl">
              Search
            </button>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  activeCategory === cat
                    ? 'bg-primary/20 text-primary border-primary/30'
                    : 'bg-foreground/5 text-muted-foreground border-border hover:bg-foreground/10 hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            {query ? `Search results for "${query}"` : 'Recent Searches & Suggestions'}
          </h2>
          {mockResults.filter(r => activeCategory === 'All' || r.type === activeCategory.replace(/s$/, '')).map((result) => (
            <div key={result.id} className="glass-panel p-5 rounded-xl hover:bg-white/[0.03] transition-colors cursor-pointer flex gap-4" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-1">
                <result.icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-base font-bold text-foreground truncate pr-4 hover:text-primary transition-colors">
                    {result.title}
                  </h3>
                  <span className="badge badge-neutral whitespace-nowrap text-2xs">{result.type}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{result.description}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="font-mono">{result.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
