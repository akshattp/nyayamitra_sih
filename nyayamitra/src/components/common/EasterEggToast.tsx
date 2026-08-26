import React, { useState, useEffect } from 'react';
import { Gavel, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ToastState {
  visible: boolean;
  type: 'ORDERED' | 'OVERRULED' | 'CONTEMPT';
  message: string;
  subtext: string;
}

export const EasterEggToast: React.FC = () => {
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    type: 'ORDERED',
    message: '',
    subtext: '',
  });

  // Konami code sequence: Up, Up, Down, Down, Left, Right, Left, Right, b, a
  useEffect(() => {
    const konamiSequence = [
      'ArrowUp', 'ArrowUp',
      'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight',
      'ArrowLeft', 'ArrowRight',
      'b', 'a'
    ];
    let currentIndex = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore in input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key.toLowerCase() === konamiSequence[currentIndex].toLowerCase()) {
        currentIndex++;
        if (currentIndex === konamiSequence.length) {
          triggerEasterEgg('ORDERED', 'SO ORDERED', 'Supreme Court of India (Constitution Bench) — Commercial Division Precedent Stamped.');
          currentIndex = 0;
        }
      } else {
        currentIndex = 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // DevTools Console Easter Egg as requested in prompt
    console.log(
      '%c⚖️ NyayaMitra AI — Indian Commercial Courts Intelligence%c\n' +
      'Deterministic Statutory Date-Math & NyayaGuard™ Anti-Hallucination Active.\n' +
      'Order VIII Rule 1 CPC: 120 days = Hard Bar (SCG Contracts).\n' +
      'Sec 12A CCA: Pre-Institution Mediation is Mandatory (Patil Automation).\n' +
      'Type window.__nyayaTriggerEasterEgg() to trigger the court seal manually.',
      'color: #7A1C1C; font-size: 14px; font-weight: bold; font-family: serif;',
      'color: #137333; font-size: 11px; font-family: monospace;'
    );

    // Expose window trigger for testing
    (window as unknown as { __nyayaTriggerEasterEgg: (type?: 'ORDERED' | 'OVERRULED') => void }).__nyayaTriggerEasterEgg = (type = 'ORDERED') => {
      if (type === 'OVERRULED') {
        triggerEasterEgg('OVERRULED', 'OBJECTION OVERRULED', 'Strict statutory timeline under Order VIII Rule 1 CPC upheld.');
      } else {
        triggerEasterEgg('ORDERED', 'SO ORDERED', 'Decree drawn under Order XX Rule 6 CPC with costs.');
      }
    };

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const triggerEasterEgg = (type: 'ORDERED' | 'OVERRULED' | 'CONTEMPT', message: string, subtext: string) => {
    setToast({
      visible: true,
      type,
      message,
      subtext,
    });

    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 4500);
  };

  if (!toast.visible) return null;

  return (
    <div
      id="nyaya-easter-egg-toast"
      className="fixed bottom-8 right-8 z-50 pointer-events-none"
    >
      <div className="animate-stamp-drop bg-[#FAF8F5] border-2 border-[#7A1C1C] rounded-lg shadow-2xl p-5 max-w-md pointer-events-auto flex items-start space-x-4">
        <div className="w-12 h-12 rounded-full bg-[#7A1C1C]/10 border border-[#7A1C1C] flex items-center justify-center shrink-0 text-[#7A1C1C]">
          <Gavel className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="court-stamp text-xs py-0.5 px-2 bg-[#7A1C1C]/5">
              {toast.message}
            </span>
            <span className="font-mono text-[10px] text-[#7A1C1C] font-semibold tracking-wider">
              COURT SEAL № 2026/DELHI-HC
            </span>
          </div>
          <p className="font-serif text-sm font-semibold text-[#111822] mt-2">
            {toast.subtext}
          </p>
          <div className="flex items-center space-x-2 mt-2 pt-2 border-t border-[#E6E1D8] text-[11px] font-mono text-[#111822]/70">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#137333]" />
            <span>NyayaGuard™ Zero-Hallucination Audit Passed</span>
          </div>
        </div>
        <button
          onClick={() => setToast(prev => ({ ...prev, visible: false }))}
          className="text-[#111822]/40 hover:text-[#111822] text-xs font-mono font-bold"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
