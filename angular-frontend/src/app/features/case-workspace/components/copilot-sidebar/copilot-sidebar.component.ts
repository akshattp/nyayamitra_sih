import { Component, Input, OnInit, OnChanges, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Bot, Send, Loader2, Shield, RefreshCw, Sparkles } from 'lucide-angular';
import { ApiService } from '../../../../core/services/api.service';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
  htmlContent?: SafeHtml;
}

@Component({
  selector: 'app-copilot-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  providers: [DatePipe],
  templateUrl: './copilot-sidebar.component.html',
  styleUrls: ['./copilot-sidebar.component.css']
})
export class CopilotSidebarComponent implements OnInit, OnChanges {
  @Input() caseData: any = null;
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  api = inject(ApiService);
  datePipe = inject(DatePipe);
  sanitizer = inject(DomSanitizer);

  icons = { Bot, Send, Loader2, Shield, RefreshCw, Sparkles };

  messages: Message[] = [];
  input = '';
  isLoading = false;

  suggestedPrompts = [
    'Summarise the strongest prosecution arguments',
    'What are the legal precedents surrounding section 20?',
    'Draft a list of cross-examination questions',
  ];

  ngOnInit() {
    this.initMessages();
  }

  ngOnChanges() {
    if (this.messages.length === 0 && this.caseData) {
      this.initMessages();
    }
  }

  parseAndSanitize(content: string): SafeHtml {
    const rawHtml = marked.parse(content) as string;
    return this.sanitizer.bypassSecurityTrustHtml(rawHtml);
  }

  initMessages() {
    const caseName = this.caseData?.parties?.[0]?.name
      ? `${this.caseData.parties[0].name} v. ${this.caseData.parties[1]?.name || 'State'}`
      : 'this case';

    const issueCount = this.caseData?.issues?.length || 0;
    const statuteCount = this.caseData?.statutes?.length || 0;
    const precedentCount = (this.caseData?.citations?.length || 0) + (this.caseData?.precedents?.length || 0);

    let intro = `Namaste! I'm your NyayaMitra Copilot. I have analysed the case documents for **${caseName}**.`;
    if (issueCount > 0 || statuteCount > 0 || precedentCount > 0) {
      intro = `Namaste! I'm your NyayaMitra Copilot for **${caseName}**. I have analysed the case documents, identified ${issueCount} legal issues, ${statuteCount} applicable statutes, and ${precedentCount} precedents.`;
    }

    const content = `${intro}\n\nHow can I assist your legal research today?`;
    this.messages = [
      {
        id: 'msg-001',
        role: 'assistant',
        content: content,
        timestamp: this.datePipe.transform(new Date(), 'HH:mm') || '',
        citations: [],
        htmlContent: this.parseAndSanitize(content)
      }
    ];
  }

  scrollToBottom() {
    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  clearConversation() {
    if (this.messages.length > 0) {
      this.messages = [this.messages[0]];
    }
  }

  async handleSend(text?: string) {
    const content = text || this.input.trim();
    if (!content || this.isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content,
      timestamp: this.datePipe.transform(new Date(), 'HH:mm') || '',
      htmlContent: this.parseAndSanitize(content)
    };

    this.messages = [...this.messages, userMsg];
    this.input = '';
    this.isLoading = true;
    this.scrollToBottom();

    const history = this.messages.map((m) => ({ role: m.role, content: m.content }));

    this.api.copilotChat({
      case_id: this.caseData?.id || 'CASE-123',
      session_id: this.caseData?.research_session_id,
      messages: history,
      question: content,
    }).subscribe({
      next: (res) => {
        const aiMsg: Message = {
          id: `msg-${Date.now()}-ai`,
          role: 'assistant',
          content: res.answer,
          timestamp: this.datePipe.transform(new Date(), 'HH:mm') || '',
          citations: res.citations || [],
          htmlContent: this.parseAndSanitize(res.answer)
        };
        this.messages = [...this.messages, aiMsg];
        this.isLoading = false;
        this.scrollToBottom();
      },
      error: () => {
        alert('Copilot unavailable — backend may be offline.');
        this.isLoading = false;
      }
    });
  }

  handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.handleSend();
    }
  }
}
