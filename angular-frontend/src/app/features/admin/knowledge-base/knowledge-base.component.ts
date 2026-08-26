import { Component, OnInit, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule, Search, Network, BookOpen, Scale, FileText, Loader2, ChevronRight, X, ExternalLink, Info, GitBranch, Users, AlertCircle } from 'lucide-angular';
import { environment } from '../../../../environments/environment';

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

@Component({
  selector: 'app-knowledge-base',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './knowledge-base.component.html',
  styleUrls: ['./knowledge-base.component.css']
})
export class KnowledgeBaseComponent {
  Network = Network; Search = Search; Loader2 = Loader2; AlertCircle = AlertCircle;
  ChevronRight = ChevronRight; X = X; ExternalLink = ExternalLink; Info = Info;
  Scale = Scale; BookOpen = BookOpen; FileText = FileText; GitBranch = GitBranch; Users = Users;

  query = '';
  results: Entity[] = [];
  searching = false;
  searchError: string | null = null;
  selectedEntity: Entity | null = null;
  networkGraph: NetworkGraph | null = null;
  loadingNetwork = false;

  debounceTimer: any = null;
  apiUrl = environment.apiUrl;

  TOPICS = [
    { label: 'Article 21', q: 'Article 21 right to life liberty' },
    { label: 'Natural Justice', q: 'natural justice audi alteram partem' },
    { label: 'Property Rights', q: 'property rights sealing premises municipal' },
    { label: 'IPC Section 302', q: 'IPC section 302 murder punishment' },
    { label: 'RERA', q: 'RERA real estate regulation developer' },
    { label: 'Evidence Act', q: 'Evidence Act admissibility confession statement' },
  ];

  typeColors: Record<string, string> = {
    judgment: '#6366f1',
    act: '#10b981',
    section: '#f59e0b',
    article: '#8b5cf6',
    topic: '#ec4899',
  };

  relColors: Record<string, string> = {
    follows: '#10b981',
    cites: '#6366f1',
    distinguishes: '#f59e0b',
    overrules: '#ef4444',
    applies: '#06b6d4',
    interprets: '#8b5cf6',
    references: '#94a3b8',
  };

  STATS = [
    { icon: this.Scale, label: 'Case Law', desc: 'Supreme & High Court judgments', color: '#6366f1' },
    { icon: this.BookOpen, label: 'Acts & Statutes', desc: 'IPC, BNSS, RERA & more', color: '#10b981' },
    { icon: this.FileText, label: 'Sections', desc: 'Provision-level search', color: '#f59e0b' },
    { icon: this.Users, label: 'Live Sources', desc: 'Indian Kanoon, eCourts', color: '#8b5cf6' },
  ];

  // Graph state variables
  @ViewChild('svgElement') svgRef!: ElementRef<SVGSVGElement>;
  viewBox = { x: 0, y: 0, w: 600, h: 500 };
  isDragging = false;
  dragStart = { x: 0, y: 0 };
  selectedEdge: NetworkEdge | null = null;
  hoveredNode: string | null = null;
  graphPositions: Record<string, { x: number, y: number }> = {};

  // For the template to use Math functions
  Math = Math;
  Object = Object;

  constructor(private http: HttpClient) { }

  getTypeIcon(type: string) {
    if (type === 'judgment') return Scale;
    if (type === 'act') return BookOpen;
    if (type === 'section' || type === 'article') return FileText;
    if (type === 'topic') return GitBranch;
    return FileText;
  }

  getColor(type: string) {
    return this.typeColors[type] || '#94a3b8';
  }

  getRelColor(rel: string) {
    return this.relColors[rel] || '#6366f1';
  }

  onSearchChange() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.doSearch(this.query), 600);
  }

  setTopic(topic: any) {
    this.query = topic.q;
    this.doSearch(topic.q);
  }

  doSearch(q: string) {
    if (q.length < 2) {
      this.results = [];
      return;
    }
    this.searching = true;
    this.searchError = null;

    this.http.get<any>(`${this.apiUrl}/api/knowledge-base/search?q=${encodeURIComponent(q)}&page_size=12`).subscribe({
      next: (data) => {
        this.results = data.results || [];
        this.searching = false;
      },
      error: (e) => {
        this.searchError = e.message || 'Search failed';
        this.searching = false;
      }
    });
  }

  selectEntity(entity: Entity) {
    this.selectedEntity = entity;
    this.networkGraph = null;
  }

  loadNetwork(entity: Entity) {
    this.loadingNetwork = true;
    const id = entity.doc_id || entity.id;
    this.http.get<any>(`${this.apiUrl}/api/knowledge-base/entities/${encodeURIComponent(id)}/network?limit=18&q=${encodeURIComponent(entity.title)}`).subscribe({
      next: (data) => {
        this.networkGraph = data;
        this.calculatePositions();
        this.loadingNetwork = false;
      },
      error: () => {
        this.networkGraph = null;
        this.loadingNetwork = false;
      }
    });
  }

  handleNodeClick(node: Entity) {
    this.selectEntity(node);
    this.loadNetwork(node);
  }

  calculatePositions() {
    if (!this.networkGraph) return;
    const W = 600, H = 500, cx = W / 2, cy = H / 2, R = 180;
    const center = this.networkGraph.nodes.find(n => n.id === this.networkGraph!.center_id) || this.networkGraph.nodes[0];
    const peripheral = this.networkGraph.nodes.filter(n => n.id !== this.networkGraph!.center_id);
    const angleStep = peripheral.length ? (2 * Math.PI) / peripheral.length : 0;

    this.graphPositions = {};
    if (center) {
      this.graphPositions[center.id] = { x: cx, y: cy };
    }
    peripheral.forEach((n, i) => {
      const angle = i * angleStep - Math.PI / 2;
      this.graphPositions[n.id] = { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
    });
  }

  onMouseDown(e: MouseEvent) {
    this.isDragging = true;
    this.dragStart = { x: e.clientX, y: e.clientY };
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.dragStart.x;
    const dy = e.clientY - this.dragStart.y;
    this.dragStart = { x: e.clientX, y: e.clientY };
    this.viewBox = { ...this.viewBox, x: this.viewBox.x - dx, y: this.viewBox.y - dy };
  }

  onMouseUp() {
    this.isDragging = false;
  }
}
