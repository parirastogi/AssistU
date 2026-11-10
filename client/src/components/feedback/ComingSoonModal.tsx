import React from 'react';
import { Button } from '../ui/Button';
import { Sparkles, X, Layers } from 'lucide-react';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureTitle?: string;
  description?: string;
}

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({
  isOpen,
  onClose,
  featureTitle = 'Assessment Feature',
  description,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#1E293B] bg-[#111827] p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-slate-800 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-[#6366F1] mb-4">
            <Sparkles className="w-7 h-7" />
          </div>

          <span className="text-xs font-semibold uppercase tracking-wider text-[#06B6D4] mb-1 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Phase 1 Foundation Active
          </span>

          <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">{featureTitle}</h3>

          <div className="my-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
            Coming in the next phase.
          </div>

          <p className="text-sm text-[#94A3B8] leading-relaxed mt-2 mb-6">
            {description ||
              `The foundation for ${featureTitle} has been laid in Phase 1. The full execution engine and AI workflows will be enabled in upcoming phases according to the roadmap.`}
          </p>

          <Button variant="primary" className="w-full" onClick={onClose}>
            Understood
          </Button>
        </div>
      </div>
    </div>
  );
};
