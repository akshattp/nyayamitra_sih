'use client';
import React, { useState, useCallback, useRef } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Search, Network, BookOpen, Scale, FileText, Loader2, ChevronRight, X, ExternalLink, Info, GitBranch, Users, AlertCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Entity {
  id: string;
  doc_id: string;
  type: 'judgment' | 'act' | 'section' | 'article' | 'topic';
  title: string;
  court?: string | null;
  year?: number | null;
  citation?: string | null;
  snippet?: string;
  source?: string;
  source_url?: string | null;
  bench?: string | null;
  author?: string | null;
  related?: Entity[];
  is_center?: boolean;
}

interface NetworkEdge {
  source: string;
  target: string;
  relation: string;
  evidence?: string;
}

interface NetworkGraph {
  center_id: string;
  nodes: Entity[];
  edges: NetworkEdge[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const TYPE_COLORS: Record<string, string> = {
  judgment: '#6366f1', // indigo
  act: '#10b981', // emerald
  section: '#f59e0b', // amber
  article: '#8b5cf6', // violet
  topic: '#ec4899', // pink
};

const TYPE_ICONS: Record<string, React.FC<{ size?: number; className?: string }>> = {
  judgment: Scale,
  act: BookOpen,
  section: FileText,
  article: FileText,
  topic: GitBranch,
};

const REL_COLORS: Record<string, string> = {
  follows: '#10b981',
  cites: '#6366f1',
  distinguishes: '#f59e0b',
  overrules: '#ef4444',
  applies: '#06b6d4',
  interprets: '#8b5cf6',
  references: '#94a3b8',
};

function EntityBadge({ type }: { type: string }) {
  const color = TYPE_COLORS[type] || '#94a3b8';
  return (
    <span className="inline-flex items-center gap-1 text-2xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
      style={{ background: color + '22', color }}>
      {type}
    </span>
  );
}

// ── SVG Radial Network Graph ──────────────────────────────────────────────────
function NetworkGraph({ graph, onNodeClick }: { graph: NetworkGraph; onNodeClick: (n: Entity) => void }) {
  const [selectedEdge, setSelectedEdge] = useState<NetworkEdge | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 600, h: 500 });
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const W = 600, H = 500, cx = W / 2, cy = H / 2, R = 180;
  const center = graph.nodes.find(n => n.id === graph.center_id) || graph.nodes[0];
  const peripheral = graph.nodes.filter(n => n.id !== graph.center_id);
  const angleStep = peripheral.length ? (2 * Math.PI) / peripheral.length : 0;

  const positions: Record<string, { x: number; y: number }> = {};
  positions[center?.id ?? ''] = { x: cx, y: cy };
  peripheral.forEach((n, i) => {
    const angle = i * angleStep - Math.PI / 2;
    positions[n.id] = { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });

  // Pan support
  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = { x: e.clientX, y: e.clientY };
    setViewBox(v => ({ ...v, x: v.x - dx, y: v.y - dy }));
  };
  const onMouseUp = () => { dragging.current = false; };

  const nodeSize = (n: Entity) => n.id === graph.center_id ? 32 : 22;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        className="w-full rounded-2xl cursor-grab active:cursor-grabbing"
        style={{ height: '420px', background: 'var(--muted)', userSelect: 'none' }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {/* Edges */}
        {graph.edges.map((edge, i) => {
          const sp = positions[edge.source];
          const tp = positions[edge.target];
          if (!sp || !tp) return null;
          const color = REL_COLORS[edge.relation] || '#6366f1';
          const isHovered = hoveredNode === edge.source || hoveredNode === edge.target;
          const mx = (sp.x + tp.x) / 2;
          const my = (sp.y + tp.y) / 2;
          return (
            <g key={i}>
              <line
                x1={sp.x} y1={sp.y} x2={tp.x} y2={tp.y}
                stroke={color}
                strokeWidth={isHovered ? 2.5 : 1.5}
                strokeOpacity={isHovered ? 0.9 : 0.4}
                strokeDasharray={edge.relation === 'references' ? '4 3' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedEdge(selectedEdge?.target === edge.target ? null : edge)}
              />
              {/* Relation label */}
              <text x={mx} y={my - 5} textAnchor="middle" fontSize={9} fill={color} opacity={isHovered ? 0.95 : 0.55} fontWeight={600} style={{ pointerEvents: 'none' }}>
                {edge.relation.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {graph.nodes.map(node => {
          const pos = positions[node.id];
          if (!pos) return null;
          const isCenter = node.id === graph.center_id;
          const color = TYPE_COLORS[node.type] || '#6366f1';
          const r = nodeSize(node);
          const label = node.title.length > 24 ? node.title.slice(0, 22) + '…' : node.title;
          const isHov = hoveredNode === node.id;
          return (
            <g
              key={node.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => onNodeClick(node)}
            >
              {/* Glow */}
              {(isCenter || isHov) && (
                <circle cx={pos.x} cy={pos.y} r={r + 8} fill={color} opacity={0.12} />
              )}
              <circle cx={pos.x} cy={pos.y} r={r} fill={color} opacity={isHov ? 1 : 0.85} stroke="white" strokeWidth={isCenter ? 3 : 1.5} />
              {/* Type letter */}
              <text x={pos.x} y={pos.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize={isCenter ? 13 : 10} fill="white" fontWeight={700} style={{ pointerEvents: 'none' }}>
                {node.type[0].toUpperCase()}
              </text>
              {/* Label below */}
              <text x={pos.x} y={pos.y + r + 12} textAnchor="middle" fontSize={9} fill="var(--foreground)" fontWeight={isCenter ? 700 : 400} opacity={0.85} style={{ pointerEvents: 'none' }}>
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: color }} />
            {type}
          </span>
        ))}
      </div>

      {/* Edge detail panel */}
      {selectedEdge && (
        <div className="absolute top-4 right-4 w-64 glass-panel rounded-xl p-4 shadow-xl" style={{ border: '1px solid var(--border)' }}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Relationship</span>
            <button onClick={() => setSelectedEdge(null)} className="text-muted-foreground hover:text-foreground">
              <X size={14} />
            </button>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded" style={{ background: (REL_COLORS[selectedEdge.relation] || '#6366f1') + '22', color: REL_COLORS[selectedEdge.relation] || '#6366f1' }}>
              {selectedEdge.relation}
            </span>
          </div>
          {selectedEdge.evidence && (
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4 mb-3">
              <span className="font-semibold text-foreground">Evidence:</span> {selectedEdge.evidence}
            </p>
          )}
          <p className="text-2xs text-muted-foreground">Click a node to explore</p>
        </div>
      )}
    </div>
  );
}

// ── Entity Detail Panel ───────────────────────────────────────────────────────
function EntityPanel({ entity, onClose, onExploreNetwork }: {
  entity: Entity;
  onClose: () => void;
  onExploreNetwork: () => void;
}) {
  const Icon = TYPE_ICONS[entity.type] || FileText;
  const color = TYPE_COLORS[entity.type] || '#6366f1';
  return (
    <div className="glass-panel rounded-2xl p-5 shadow-xl h-full flex flex-col" style={{ border: '1px solid var(--border)' }}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: color + '22' }}>
            <Icon size={20} color={color} />
          </div>
          <div>
            <EntityBadge type={entity.type} />
            <h3 className="text-sm font-bold text-foreground mt-1 leading-snug">{entity.title}</h3>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground shrink-0 p-1">
          <X size={16} />
        </button>
      </div>

      <div className="space-y-2 mb-4 flex-1 overflow-y-auto">
        {entity.court && <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground w-16 shrink-0">Court</span><span className="text-foreground font-medium">{entity.court}</span></div>}
        {entity.year && <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground w-16 shrink-0">Year</span><span className="text-foreground font-medium">{entity.year}</span></div>}
        {entity.citation && <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground w-16 shrink-0">Citation</span><span className="text-foreground font-medium">{entity.citation}</span></div>}
        {entity.bench && <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground w-16 shrink-0">Bench</span><span className="text-foreground">{entity.bench}</span></div>}
        {entity.source && <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground w-16 shrink-0">Source</span><span className="text-foreground">{entity.source}</span></div>}
        {entity.snippet && (
          <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-5">{entity.snippet}</p>
          </div>
        )}
      </div>

      {/* Action buttons reusing existing routes */}
      <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={onExploreNetwork}
          className="w-full btn-primary text-xs py-2 gap-2"
        >
          <Network size={13} /> Explore Network
        </button>
        {entity.source_url && (
          <a href={entity.source_url} target="_blank" rel="noopener noreferrer"
            className="w-full btn-ghost text-xs py-2 gap-2 flex items-center justify-center">
            <ExternalLink size={13} /> View Judgment
          </a>
        )}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function KnowledgeBaseContent() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Entity[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [networkGraph, setNetworkGraph] = useState<NetworkGraph | null>(null);
  const [loadingNetwork, setLoadingNetwork] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(`${API_BASE}/api/knowledge-base/search?q=${encodeURIComponent(q)}&page_size=12`);
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setResults(data.results || []);
    } catch (e: unknown) {
      setSearchError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(v), 600);
  };

  const selectEntity = (entity: Entity) => {
    setSelectedEntity(entity);
    setNetworkGraph(null); // clear network; only load when user requests
  };

  const loadNetwork = useCallback(async (entity: Entity) => {
    setLoadingNetwork(true);
    try {
      const id = entity.doc_id || entity.id;
      const res = await fetch(`${API_BASE}/api/knowledge-base/entities/${encodeURIComponent(id)}/network?limit=18&q=${encodeURIComponent(entity.title)}`);
      if (!res.ok) throw new Error('Network load failed');
      const data = await res.json();
      setNetworkGraph(data);
    } catch (_) {
      setNetworkGraph(null);
    } finally {
      setLoadingNetwork(false);
    }
  }, []);

  const handleNodeClick = (node: Entity) => {
    setSelectedEntity(node);
    setNetworkGraph(null);
  };

  // Quick topic chips
  const TOPICS = [
    { label: 'Article 21', q: 'Article 21 right to life liberty' },
    { label: 'Natural Justice', q: 'natural justice audi alteram partem' },
    { label: 'Property Rights', q: 'property rights sealing premises municipal' },
    { label: 'IPC Section 302', q: 'IPC section 302 murder punishment' },
    { label: 'RERA', q: 'RERA real estate regulation developer' },
    { label: 'Evidence Act', q: 'Evidence Act admissibility confession statement' },
  ];

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div>
          <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Network size={18} className="text-primary" />
            Knowledge Base
          </h1>
          <p className="text-xs text-muted-foreground">Legal Intelligence Network</p>
        </div>
        <ThemeToggle />
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-xl mx-auto">
        {/* Hero search */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold text-foreground mb-1">Legal Intelligence Network</h2>
          <p className="text-sm text-muted-foreground mb-5">Search judgments, acts, sections, and constitutional articles — and explore their legal network</p>
          <div className="relative max-w-xl mx-auto">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            {searching && <Loader2 size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-primary animate-spin" />}
            <input
              type="text"
              value={query}
              onChange={handleSearch}
              placeholder='Search "Article 21", "Municipal Corporation sealing", "BNSS"...'
              className="input-field w-full pl-10 pr-10 py-3 text-sm rounded-xl"
              style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}
            />
          </div>
          {/* Quick topic chips */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {TOPICS.map(t => (
              <button key={t.label}
                onClick={() => { setQuery(t.q); doSearch(t.q); }}
                className="btn-ghost text-xs py-1.5 px-3 rounded-full"
                style={{ border: '1px solid var(--border)' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {searchError && (
          <div className="flex items-center gap-2 text-sm text-red-500 bg-red-500/10 rounded-xl px-4 py-3 mb-6">
            <AlertCircle size={15} />
            {searchError}
          </div>
        )}

        {/* Main grid: Results + Entity Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Results list */}
          <div className="lg:col-span-1">
            {results.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  {results.length} results for &ldquo;{query}&rdquo;
                </h3>
                <div className="space-y-2">
                  {results.map(r => {
                    const color = TYPE_COLORS[r.type] || '#6366f1';
                    const Icon = TYPE_ICONS[r.type] || FileText;
                    const isSelected = selectedEntity?.id === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() => selectEntity(r)}
                        className="glass-panel rounded-xl p-3 cursor-pointer transition-all hover:scale-[1.01]"
                        style={{
                          border: isSelected ? `1.5px solid ${color}` : '1px solid var(--border)',
                          background: isSelected ? color + '10' : undefined,
                        }}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: color + '22' }}>
                            <Icon size={13} color={color} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <EntityBadge type={r.type} />
                              {r.year && <span className="text-2xs text-muted-foreground">{r.year}</span>}
                            </div>
                            <p className="text-xs font-semibold text-foreground leading-snug truncate">{r.title}</p>
                            {r.court && <p className="text-2xs text-muted-foreground mt-0.5">{r.court}</p>}
                          </div>
                          <ChevronRight size={14} className="text-muted-foreground shrink-0 mt-1" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {!results.length && !searching && !query && (
              <div className="text-center py-12">
                <Network size={40} className="mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground font-medium">Search to explore the legal network</p>
                <p className="text-xs text-muted-foreground mt-1">Find judgments, acts, sections and articles</p>
              </div>
            )}
          </div>

          {/* Right: Entity panel + Network */}
          <div className="lg:col-span-2 space-y-4">
            {selectedEntity && !networkGraph && (
              <EntityPanel
                entity={selectedEntity}
                onClose={() => setSelectedEntity(null)}
                onExploreNetwork={() => loadNetwork(selectedEntity)}
              />
            )}

            {loadingNetwork && (
              <div className="flex items-center justify-center py-16 glass-panel rounded-2xl" style={{ border: '1px solid var(--border)' }}>
                <Loader2 size={24} className="animate-spin text-primary mr-3" />
                <span className="text-sm text-muted-foreground">Loading legal network…</span>
              </div>
            )}

            {networkGraph && !loadingNetwork && (
              <div className="glass-panel rounded-2xl p-5" style={{ border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Network size={15} className="text-primary" />
                      Legal Network
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{networkGraph.nodes.length} authorities · {networkGraph.edges.length} relationships · Click edge for details · Click node to explore</p>
                  </div>
                  <button onClick={() => { setNetworkGraph(null); }}
                    className="text-muted-foreground hover:text-foreground p-1">
                    <X size={16} />
                  </button>
                </div>
                <NetworkGraph graph={networkGraph} onNodeClick={(node) => {
                  handleNodeClick(node);
                  // Fetch network for newly clicked node
                  loadNetwork(node);
                }} />
              </div>
            )}

            {!selectedEntity && !networkGraph && !loadingNetwork && (
              <div className="flex items-center justify-center py-20 glass-panel rounded-2xl" style={{ border: '1px solid var(--border)' }}>
                <div className="text-center">
                  <Info size={36} className="mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground font-medium">Select an entity to view details</p>
                  <p className="text-xs text-muted-foreground mt-1">Then click &ldquo;Explore Network&rdquo; to see its legal connections</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
          {[
            { icon: Scale, label: 'Case Law', desc: 'Supreme & High Court judgments', color: '#6366f1' },
            { icon: BookOpen, label: 'Acts & Statutes', desc: 'IPC, BNSS, RERA & more', color: '#10b981' },
            { icon: FileText, label: 'Sections', desc: 'Provision-level search', color: '#f59e0b' },
            { icon: Users, label: 'Live Sources', desc: 'Indian Kanoon, eCourts', color: '#8b5cf6' },
          ].map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="glass-panel rounded-xl p-4" style={{ border: '1px solid var(--border)' }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: color + '20' }}>
                <Icon size={16} color={color} />
              </div>
              <p className="text-sm font-bold text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
