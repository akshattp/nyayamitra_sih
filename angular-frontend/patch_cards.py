import re

with open("src/app/features/landing/landing.component.html", "r") as f:
    content = f.read()

# Locate the section
start_marker = "<!-- Feature 1 -->"
end_marker = "</section>"
start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

original_section = content[start_idx:end_idx]

new_section = """<!-- Feature 1 -->
        <div class="scroll-reveal" style="transition-delay: 50ms;">
          <div class="animate-float-1 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-blue-500/50 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-blue-900/30 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="CircuitBoard" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-blue-900/40 text-blue-400 rounded border border-blue-500/30">AGENTIC PIPELINE</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">Multi-Agent Case Synthesis</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                Autonomous agents extract undisputed facts from petitions &amp; FIRs, frame contentious legal issues, and draft comprehensive case memos.
              </p>
            </div>
          </div>
        </div>

        <!-- Feature 2 -->
        <div class="scroll-reveal" style="transition-delay: 150ms;">
          <div class="animate-float-2 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-emerald-500/50 hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-emerald-900/30 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="ShieldCheck" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-emerald-900/40 text-emerald-400 rounded border border-emerald-500/30">ZERO-HALLUCINATION</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">NyayaGuard™ Verification</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                Mathematical AST verification cross-referencing SCC Online, AIR, and Supreme Court gazettes to intercept phantom citations before court filing.
              </p>
            </div>
          </div>
        </div>

        <!-- Feature 3 -->
        <div class="scroll-reveal" style="transition-delay: 250ms;">
          <div class="animate-float-3 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-purple-500/50 hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-purple-900/30 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="MessageSquare" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-purple-900/40 text-purple-400 rounded border border-purple-500/30">IN-WORKSPACE AI</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">Interactive Legal Copilot</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                Real-time conversational assistant grounded in uploaded case documents and Indian Bare Acts for instant Q&amp;A, statutory lookups, and strategy advisory.
              </p>
            </div>
          </div>
        </div>

        <!-- Feature 4 -->
        <div class="scroll-reveal" style="transition-delay: 350ms;">
          <div class="animate-float-1 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-amber-500/50 hover:shadow-[0_0_30px_-5px_rgba(245,158,11,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-amber-900/30 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="ScanEye" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-amber-900/40 text-amber-400 rounded border border-amber-500/30">VECTOR SEARCH</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">Intelligent Document OCR</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                High-accuracy OCR ingestion for scanned petitions, witness testimonies, and charge sheets with semantic chunking and FAISS vector search.
              </p>
            </div>
          </div>
        </div>

        <!-- Feature 5 -->
        <div class="scroll-reveal" style="transition-delay: 450ms;">
          <div class="animate-float-2 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-cyan-500/50 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-cyan-900/30 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="Clock" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-cyan-900/40 text-cyan-400 rounded border border-cyan-500/30">GOV &amp; REGISTRY</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">Judicial Pendency Auditing</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                Pan-jurisdiction pendency auditing, Section 12A mediation tracking, and statutory clocks for Order VIII Rule 1 (120-day written statement limit).
              </p>
            </div>
          </div>
        </div>

        <!-- Feature 6 -->
        <div class="scroll-reveal" style="transition-delay: 550ms;">
          <div class="animate-float-3 h-full">
            <div class="h-full p-8 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 shadow-sm hover:border-rose-500/50 hover:shadow-[0_0_30px_-5px_rgba(244,63,94,0.25)] transition-all group space-y-4">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-lg bg-rose-900/30 text-rose-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <lucide-icon [img]="Scale" [size]="24"></lucide-icon>
                </div>
                <span class="text-[10px] font-mono font-bold tracking-wider px-2 py-1 bg-rose-900/40 text-rose-400 rounded border border-rose-500/30">PRACTICE PORTAL</span>
              </div>
              <h3 class="font-sans text-xl font-bold text-white">Law Firm Practice Workspace</h3>
              <p class="text-sm text-gray-300 leading-relaxed">
                End-to-end practice management for Senior Counsel &amp; law firms to manage client portfolios, allocate associate lawyers, and track case progress.
              </p>
            </div>
          </div>
        </div>

      </div>
"""

new_content = content[:start_idx] + new_section + content[end_idx:]

with open("src/app/features/landing/landing.component.html", "w") as f:
    f.write(new_content)

print("done")
