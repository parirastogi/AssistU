import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  ArrowRight,
  Brain,
  Code2,
  Bot,
  RotateCcw,
  BarChart3,
  CheckCircle2,
  Cpu,
  ChevronRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reasoning' | 'complexity' | 'edgecases' | 'code'>('reasoning');

  const sections = [
    {
      id: 'ai-assessments',
      title: 'AI-Powered Assessments',
      subtitle: 'Evaluates problem decomposition, algorithm choice, and architectural logic before a single line of code is run.',
      icon: Cpu,
      badge: 'Reasoning Engine',
      points: [
        'Progressive reasoning capture (Approach → Complexity → Edge Cases → Pseudocode)',
        'Guardrails prevent code generation shortcuts during live tests',
        'Multi-dimensional rubric evaluating solution optimality',
      ],
    },
    {
      id: 'role-based',
      title: 'Role-Based Assessments',
      subtitle: 'Targeted workflows configured for Software Engineer, Backend, Fullstack, and ML Engineer positions.',
      icon: Brain,
      badge: 'Role Tracks',
      points: [
        'Curated company pattern simulations (Microsoft, Google, Amazon style)',
        'Balanced question distribution across DSA, DBMS, and System Design',
        'Standardized scoring benchmarks for objective talent evaluation',
      ],
    },
    {
      id: 'coding-practice',
      title: 'Coding Practice',
      subtitle: 'Topic-wise technical mastery covering core data structures and algorithmic paradigms.',
      icon: Code2,
      badge: 'Topic Mastery',
      points: [
        'In-depth modules: Arrays, Dynamic Programming, Graphs, Trees, and Heaps',
        'Adaptive hints that guide conceptual understanding without giving away solutions',
        'Integrated edge-case validator testing real-world boundary conditions',
      ],
    },
    {
      id: 'mock-interviews',
      title: 'AI Mock Interviews',
      subtitle: 'Dynamic conversational technical interviews with adaptive contextual follow-ups.',
      icon: Bot,
      badge: 'Conversational AI',
      points: [
        'Dynamic follow-up questions reacting directly to candidate verbal & code responses',
        'Resume-aware customized problem statements matching candidate background',
        'Comprehensive interview feedback detailing clarity, trade-offs, and depth',
      ],
    },
    {
      id: 'personalized-revision',
      title: 'Personalized Revision',
      subtitle: 'Continuous learning that diagnoses your conceptual blindspots instead of random question drilling.',
      icon: RotateCcw,
      badge: 'Targeted Growth',
      points: [
        'Historical attempt error clustering (e.g. DP transitions, graph cycles, SQL joins)',
        'Custom revision tests generated dynamically targeting weak concepts',
        'Progressive mastery tracking showing tangible improvement over time',
      ],
    },
    {
      id: 'performance-insights',
      title: 'Performance Insights',
      subtitle: 'Unified technical skill profiles and actionable analytical breakdowns.',
      icon: BarChart3,
      badge: 'Skill Intelligence',
      points: [
        'Granular radar charts mapping data structures, design, and problem decomposition',
        'Comparative cohort percentiles and interview readiness scores',
        'Detailed diagnostic breakdown of code cleanliness and time complexity awareness',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-[#1E293B] bg-[#0B1020]/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/95 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/10 overflow-hidden border border-slate-700/60 shrink-0">
            <img src="/logo.png" alt="AssistU Logo" className="w-full h-full object-contain rounded-lg" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white">AssistU</span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Platform</a>
          <a href="#architecture" className="hover:text-white transition-colors">How It Evaluates</a>
          <a href="#college" className="hover:text-white transition-colors">College Assessment</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
          <Link to="/signup">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-20 px-4 sm:px-8 max-w-7xl mx-auto w-full overflow-hidden">
        {/* Subtle radial backdrops */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-indigo-500/15 via-cyan-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111827] border border-[#1E293B] text-xs font-medium text-slate-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#06B6D4] animate-pulse" />
            <span className="text-[#06B6D4] font-semibold">Phase 1 Foundation Live</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">Evaluating cognitive technical depth</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Assess. Practice. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#6366F1] via-[#818CF8] to-[#06B6D4]">
              Interview. Improve.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            An AI-powered technical assessment platform that evaluates
            <strong className="text-slate-200 font-semibold"> how you think</strong>—not just what you code.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link to="/signup" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto px-8 shadow-xl shadow-indigo-500/25"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Get Started
              </Button>
            </Link>

            <a href="#features" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8">
                Explore Platform
              </Button>
            </a>
          </div>
        </div>

        {/* Visual Platform Representation (Assessment Workflow Engine Mockup) */}
        <div className="mt-14 max-w-5xl mx-auto relative">
          <div className="rounded-2xl border border-[#1E293B] bg-[#111827] shadow-2xl overflow-hidden">
            {/* Window title bar */}
            <div className="h-11 bg-[#0F172A] border-b border-[#1E293B] px-4 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/70" />
                <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                <span className="ml-2 text-xs font-mono text-slate-400">
                  AssistU Reasoning Assessment &bull; Technical Problem Decomposition
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                  Time: 38:40
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Role: SDE II
                </span>
              </div>
            </div>

            {/* Assessment Stage Pipeline Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-[#1E293B] bg-[#0D1326] text-xs">
              <button
                onClick={() => setActiveTab('reasoning')}
                className={`p-3 flex items-center justify-center gap-2 font-medium transition-colors border-r border-[#1E293B] ${
                  activeTab === 'reasoning'
                    ? 'bg-[#111827] text-indigo-400 border-b-2 border-b-indigo-500'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>1. Problem Approach</span>
              </button>

              <button
                onClick={() => setActiveTab('complexity')}
                className={`p-3 flex items-center justify-center gap-2 font-medium transition-colors border-r border-[#1E293B] ${
                  activeTab === 'complexity'
                    ? 'bg-[#111827] text-indigo-400 border-b-2 border-b-indigo-500'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>2. Complexity Analysis</span>
              </button>

              <button
                onClick={() => setActiveTab('edgecases')}
                className={`p-3 flex items-center justify-center gap-2 font-medium transition-colors border-r border-[#1E293B] ${
                  activeTab === 'edgecases'
                    ? 'bg-[#111827] text-indigo-400 border-b-2 border-b-indigo-500'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>3. Relevant Edge Cases</span>
              </button>

              <button
                onClick={() => setActiveTab('code')}
                className={`p-3 flex items-center justify-center gap-2 font-medium transition-colors ${
                  activeTab === 'code'
                    ? 'bg-[#111827] text-indigo-400 border-b-2 border-b-indigo-500'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>4. Code Execution</span>
              </button>
            </div>

            {/* Interactive stage content */}
            <div className="p-6 font-mono text-xs text-slate-300 min-h-[220px] flex flex-col justify-between">
              {activeTab === 'reasoning' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 font-bold uppercase tracking-wider text-[11px]">
                      Candidate Thought Process
                    </span>
                    <Badge variant="success">Validated by AI Evaluator</Badge>
                  </div>
                  <p className="text-slate-300 leading-relaxed font-sans text-sm">
                    "I will use a Single-Pass Hash Map to index seen elements mapped to their array indices.
                    For each number <code className="text-cyan-400">x</code>, I check if <code className="text-cyan-400">target - x</code> exists in the map.
                    This achieves optimal time complexity over brute force O(N²)."
                  </p>
                  <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-[12px] font-sans text-slate-400">
                    <strong className="text-indigo-300">AI Reasoning Score:</strong> 9.5/10 — Approach is optimal and accurately identifies space-time tradeoff.
                  </div>
                </div>
              )}

              {activeTab === 'complexity' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 font-bold uppercase tracking-wider text-[11px]">
                      Algorithmic Space & Time Guarantees
                    </span>
                    <Badge variant="success">Optimal</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
                    <div className="p-3 rounded-lg bg-[#0F172A] border border-[#1E293B]">
                      <span className="text-slate-400 text-xs block font-mono">Time Complexity</span>
                      <span className="text-base font-bold text-white font-mono">O(N)</span>
                      <p className="text-xs text-slate-400 mt-1">Single traversal through input array.</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0F172A] border border-[#1E293B]">
                      <span className="text-slate-400 text-xs block font-mono">Space Complexity</span>
                      <span className="text-base font-bold text-white font-mono">O(N)</span>
                      <p className="text-xs text-slate-400 mt-1">Auxiliary storage for hash map lookups.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'edgecases' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-cyan-400 font-bold uppercase tracking-wider text-[11px]">
                      Edge-Case Reasoning Evaluation
                    </span>
                    <Badge variant="cyan">3 Categories Identified</Badge>
                  </div>
                  <div className="space-y-2 font-sans text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Negative numbers and zeros handled without underflow.</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Duplicate numbers matching exact target sum (e.g. [3, 3] with target 6).</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Array lengths at boundary minimums (n &lt; 2).</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'code' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
                      Code Unlocked — Reasoning Completed
                    </span>
                    <span className="text-slate-500 text-[11px]">TypeScript / Node 22</span>
                  </div>
                  <pre className="text-slate-300 bg-[#0A0E1A] p-3 rounded-lg overflow-x-auto text-[11px] leading-relaxed border border-[#1E293B]">
{`function solve(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  return null;
}`}
                  </pre>
                </div>
              )}

              <div className="pt-4 border-t border-[#1E293B] flex items-center justify-between text-slate-500 text-[11px] font-sans">
                <span>Phase 1 Architecture: Shared Assessment Engine Protocol</span>
                <span className="text-indigo-400 flex items-center gap-1">
                  Preview State <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Sections Grid */}
      <section id="features" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto w-full border-t border-[#1E293B]/70">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <Badge variant="primary">Core Capabilities</Badge>
          <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
            Built for Real Engineering Excellence
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Every module is designed to reveal technical maturity, design tradeoffs, and problem solving adaptability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Card
                key={section.id}
                className="bg-[#111827] border-[#1E293B] hover:border-indigo-500/40 hover:bg-[#131D33] transition-all flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="outline">{section.badge}</Badge>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white">{section.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {section.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-[#1E293B]">
                    {section.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* College Assessment Section */}
      <section id="college" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto w-full border-t border-[#1E293B]/70">
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-[#111827] to-cyan-950/30 p-8 sm:p-12 relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <Badge variant="cyan">Integrated College Assessment</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              One Unified Login. Role-Based College & Campus Tests.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Instructors can build custom tests with instructor questions or AI question generation, configure test links, and distribute them to students directly through AssistU.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Link to="/signup">
                <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Register as College Admin / Student
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="md">
                  Existing User Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#1E293B] bg-[#0A0E1B] py-8 px-4 sm:px-8 text-center sm:text-left">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/95 p-0.5 flex items-center justify-center overflow-hidden border border-slate-700/60 shrink-0">
              <img src="/logo.png" alt="AssistU Logo" className="w-full h-full object-contain rounded" />
            </div>
            <span className="font-bold text-sm text-white">AssistU Platform</span>
            <span className="text-xs text-slate-500">&bull; Phase 1 Production Foundation</span>
          </div>

          <p className="text-xs text-slate-500">
            Evaluating how you think—not just what you code. Built with React, Node Express, and Supabase.
          </p>
        </div>
      </footer>
    </div>
  );
};
