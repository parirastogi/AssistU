import React from 'react';
import { DsaProblemPublic, Difficulty } from '../../types/dsa';
import { BookOpen, Clock, Tag, AlertCircle } from 'lucide-react';

interface ProblemPanelProps {
  problem: DsaProblemPublic;
}

export const ProblemPanel: React.FC<ProblemPanelProps> = ({ problem }) => {
  const getDifficultyBadge = (diff: Difficulty) => {
    switch (diff) {
      case 'Easy':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">Easy</span>;
      case 'Medium':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">Medium</span>;
      case 'Hard':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">Hard</span>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#0D1326] border-r border-[#1E293B] overflow-y-auto p-5 space-y-6">
      {/* Title & Meta */}
      <div className="space-y-3 pb-4 border-b border-[#1E293B]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {getDifficultyBadge(problem.difficulty)}
            <span className="text-xs font-semibold text-slate-300 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700">
              {problem.topic}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{problem.estimatedTimeMinutes} mins</span>
          </div>
        </div>

        <h1 className="text-xl font-extrabold text-white tracking-tight">
          {problem.title}
        </h1>

        {problem.subtopic && (
          <p className="text-xs font-semibold text-cyan-400">
            {problem.subtopic}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
          Problem Statement
        </h3>
        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line font-sans">
          {problem.description}
        </div>
      </div>

      {/* Input / Output Format */}
      {(problem.inputFormat || problem.outputFormat) && (
        <div className="space-y-3 pt-2">
          {problem.inputFormat && (
            <div className="p-3 rounded-lg bg-[#111827] border border-[#1E293B] space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Input Format
              </span>
              <p className="text-xs text-slate-300 font-mono">{problem.inputFormat}</p>
            </div>
          )}

          {problem.outputFormat && (
            <div className="p-3 rounded-lg bg-[#111827] border border-[#1E293B] space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Output Format
              </span>
              <p className="text-xs text-slate-300 font-mono">{problem.outputFormat}</p>
            </div>
          )}
        </div>
      )}

      {/* Examples */}
      <div className="space-y-4 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-cyan-400" />
          Examples
        </h3>

        {problem.examples.map((ex, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-[#111827] border border-[#1E293B] space-y-2 text-xs font-mono"
          >
            <div className="flex items-center justify-between text-slate-400 text-[11px] font-sans pb-1 border-b border-slate-800">
              <span className="font-bold text-white">Example {idx + 1}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px] font-sans">Input:</span>
              <pre className="text-cyan-300 bg-[#090D1A] p-2 rounded border border-slate-800/80 overflow-x-auto text-[11px]">
                {ex.input}
              </pre>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px] font-sans">Output:</span>
              <pre className="text-emerald-300 bg-[#090D1A] p-2 rounded border border-slate-800/80 overflow-x-auto text-[11px]">
                {ex.output}
              </pre>
            </div>

            {ex.explanation && (
              <div className="pt-1 text-[11px] text-slate-400 font-sans leading-relaxed">
                <span className="text-slate-300 font-semibold">Explanation: </span>
                {ex.explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Constraints */}
      {problem.constraints && problem.constraints.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            Constraints
          </h3>
          <ul className="space-y-1.5 p-3 rounded-xl bg-[#111827] border border-[#1E293B] text-xs font-mono text-slate-300">
            {problem.constraints.map((c, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
