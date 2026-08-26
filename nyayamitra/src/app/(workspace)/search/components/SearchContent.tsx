'use client';
import React, { useState } from 'react';
import { Search, FileText, Scale, BookOpen, Loader2 } from 'lucide-react';
import { searchKnowledgeBase, type SearchResult } from '@/services/api';
import { toast } from 'sonner';

const categories = ['All', 'Cases', 'Precedents', 'Laws', 'Documents'];

function typeIcon(type: string) {
  if (type === 'judgment') return Scale;
  if (type === 'statute') return BookOpen;
  return FileText;
}

export default function SearchContent() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [backendMessage, setBackendMessage] = useState<string | null>(null);

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setIsLoading(true);
    setHasSearched(true);
    try {
      const res = await searchKnowledgeBase(q);
      setResults(res.results);
      setBackendMessage(res.message);
    } catch {
      toast.error('Search failed — backend may be offline.');
      setResults([]);
      setBackendMessage(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const filtered = results.filter((r) => {
    if (activeCategory === 'All') return true;
    const cat = activeCategory.replace(/s$/, '').toLowerCase();
    return r.type.toLowerCase().includes(cat);
  });

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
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
              onKeyDown={handleKeyDown}
              className="pl-12 pr-4 py-4 text-base w-full rounded-2xl outline-none transition-all placeholder:text-muted-foreground"
              style={{ background: 'var(--muted)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
            />
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary py-1.5 px-4 text-sm rounded-xl disabled:opacity-60"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : 'Search'}
            </button>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all border ${activeCategory === cat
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
            {hasSearched ? `Search results for "${query}"` : 'Recent Searches & Suggestions'}
          </h2>

          {isLoading && (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 size={18} className="animate-spin text-primary" />
              <span className="text-sm">Searching knowledge base...</span>
            </div>
          )}

          {!isLoading && hasSearched && filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Search size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">{backendMessage || 'No results found. Try a different query.'}</p>
            </div>
          )}

          {!isLoading && filtered.map((result, idx) => {
            const Icon = typeIcon(result.type);
            const CardWrapper = result.source_url ? 'a' : 'div';
            const wrapperProps = result.source_url ? { href: result.source_url, target: '_blank', rel: 'noopener noreferrer' } : {};

            return (
              <CardWrapper
                {...wrapperProps}
                key={result.result_id || idx}
                className="glass-panel p-5 rounded-xl hover:bg-white/[0.05] transition-colors flex gap-4 group"
                style={{ border: '1px solid var(--border)' }}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-1">
                  <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-base font-bold text-foreground truncate pr-4 group-hover:text-primary transition-colors">
                      {result.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      {result.source && (
                        <span className="text-xs text-muted-foreground mr-1">
                          Source: <span className="text-foreground font-medium">{result.source}</span>
                        </span>
                      )}
                      <span className="badge badge-neutral whitespace-nowrap text-2xs capitalize">{result.type}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{result.snippet}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    {result.court && <span className="flex text-foreground/80">{result.court}</span>}
                    {result.bench && (
                      <span className="flex items-center gap-1 text-foreground/70">
                        <span className="opacity-60">Bench:</span> {result.bench}
                      </span>
                    )}
                    {result.author && (
                      <span className="flex items-center gap-1 text-foreground/70">
                        <span className="opacity-60">Author:</span> {result.author}
                      </span>
                    )}
                    {result.year && <span className="font-mono bg-white/5 px-2 py-0.5 rounded">{result.year}</span>}
                    {result.citation && <span className="font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">{result.citation}</span>}
                  </div>
                </div>
              </CardWrapper>
            );
          })}
        </div>
      </div>
    </div>
  );
}
