import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, FileText, Scale, BookOpen, Loader2 } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { SearchResult } from '../../core/models/models';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent {
  api = inject(ApiService);
  icons = { Search, FileText, Scale, BookOpen, Loader2 };

  categories = ['All', 'Cases', 'Precedents', 'Laws', 'Documents'];
  activeCategory = 'All';
  query = '';
  results: SearchResult[] = [];
  isLoading = false;
  hasSearched = false;
  backendMessage: string | null = null;

  typeIcon(type: string) {
    if (type === 'judgment') return this.icons.Scale;
    if (type === 'statute') return this.icons.BookOpen;
    return this.icons.FileText;
  }

  handleSearch() {
    const q = this.query.trim();
    if (!q) return;
    this.isLoading = true;
    this.hasSearched = true;
    
    this.api.searchKnowledgeBaseLive(q).subscribe({
      next: (res) => {
        this.results = res.results;
        this.backendMessage = res.message || null;
        this.isLoading = false;
      },
      error: () => {
        alert('Search failed — backend may be offline.');
        this.results = [];
        this.backendMessage = null;
        this.isLoading = false;
      }
    });
  }

  handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      this.handleSearch();
    }
  }

  get filtered() {
    return this.results.filter((r) => {
      if (this.activeCategory === 'All') return true;
      const cat = this.activeCategory.replace(/s$/, '').toLowerCase();
      return r.type.toLowerCase().includes(cat);
    });
  }
}
