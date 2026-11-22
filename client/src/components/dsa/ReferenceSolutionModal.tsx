import React, { useState, useEffect } from 'react';
import { ReferenceSolution, SupportedLanguage } from '../../types/dsa';
import { dsaService } from '../../services/dsaService';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  X,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface ReferenceSolutionModalProps {
  isOpen: boolean;
  sessionId: string;
  onClose: () => void;
}

export const ReferenceSolutionModal: React.FC<ReferenceSolutionModalProps> = ({
  isOpen,
  sessionId,
  onClose,
}) => {
  const [solution, setSolution] = useState<ReferenceSolution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<SupportedLanguage>('cpp');

  useEffect(() => {
    if (isOpen && sessionId) {
      loadSolution();
    }
  }, [isOpen, sessionId]);

  const loadSolution = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dsaService.getReferenceSolution(sessionId);
      setSolution(data);
    } catch (err: any) {
      setError(err.message || 'Reference solution is locked or unavailable.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#0E1526] border border-emerald-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#121B30] border-b border-[#1E293B] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Official Reference Solution
                </h2>
                <Badge variant="success">Unlocked</Badge>
              </div>
              <p className="text-xs text-slate-400">
                Full algorithmic walkthrough, complexity analysis, and multi-language implementation
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-300 text-xs sm:text-sm">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Verifying solution unlock permissions & loading reference solution...
            </div>
          ) : error ? (
            <div className="p-6 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-400 text-center">
              {error}
            </div>
          ) : solution ? (
            <>
              {/* Approach & Walkthrough */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  {solution.title}
                </h3>
                <p className="text-slate-300 leading-relaxed bg-[#111827] p-4 rounded-xl border border-[#1E293B]">
                  {solution.approach}
                </p>
              </div>

              {/* Step-by-Step Walkthrough */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Step-by-Step Walkthrough
                </h4>
                <ul className="space-y-2 p-4 rounded-xl bg-[#111827] border border-[#1E293B]">
                  {solution.walkthrough.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold font-mono text-[11px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pseudocode */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Algorithmic Pseudocode
                </h4>
                <pre className="p-4 rounded-xl bg-[#090D1A] border border-[#1E293B] text-cyan-300 text-xs font-mono overflow-x-auto leading-relaxed">
                  {solution.pseudocode}
                </pre>
              </div>

              {/* Multi-language Implementation */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Production Code
                  </h4>

                  {/* Language Tabs */}
                  <div className="flex items-center gap-1">
                    {(['cpp', 'java', 'python', 'javascript'] as SupportedLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase transition-colors ${
                          activeLang === lang
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <pre className="p-4 rounded-xl bg-[#090D1A] border border-[#1E293B] text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
                  {solution.code[activeLang] || '// Solution in this language is currently being finalized.'}
                </pre>
              </div>

              {/* Complexity Analysis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                    Time Complexity
                  </span>
                  <p className="text-sm font-bold text-white font-mono">{solution.timeComplexity}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                    Space Complexity
                  </span>
                  <p className="text-sm font-bold text-white font-mono">{solution.spaceComplexity}</p>
                </div>
              </div>

              {/* Edge Cases Handled */}
              {solution.edgeCases && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Edge Cases Addressed
                  </h4>
                  <ul className="list-disc list-inside space-y-1 p-4 rounded-xl bg-[#111827] border border-[#1E293B] text-xs text-slate-400">
                    {solution.edgeCases.map((ec, idx) => (
                      <li key={idx}>{ec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-[#121B30] border-t border-[#1E293B] flex items-center justify-end shrink-0">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
