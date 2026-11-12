import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  Search,
  CheckCircle2,
  Clock,
  Circle,
  Building2,
  Trophy,
  ArrowRight,
  Sparkles,
  Layers,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { practiceService, PracticeProblem, PracticeStats } from '../../services/practiceService';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const CATEGORIES = [
  'All',
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack',
  'Binary Search',
  'Linked List',
  'Trees',
  'Graphs',
  'Heap / Priority Queue',
  'Dynamic Programming',
  'Intervals',
  'Tries',
];

export const PracticeListPage: React.FC = () => {
  const navigate = useNavigate();

  const [problems, setProblems] = useState<PracticeProblem[]>([]);
  const [stats, setStats] = useState<PracticeStats>({ total: 42, solved: 0, attempted: 0, unsolved: 42 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedCompany, setSelectedCompany] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchProblems = async () => {
    try {
      setIsLoading(true);
      const res = await practiceService.getProblems({
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        difficulty: selectedDifficulty !== 'All' ? selectedDifficulty : undefined,
        company: selectedCompany !== 'All' ? selectedCompany : undefined,
        status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
        search: searchQuery ? searchQuery : undefined,
      });
      setProblems(res.problems);
      if (res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load practice problems:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, [selectedCompany, selectedDifficulty, selectedCategory, selectedStatus]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProblems();
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Easy</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">Medium</span>;
      case 'Hard':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">Hard</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30">{difficulty}</span>;
    }
  };

  const getStatusIcon = (status?: string) => {
    if (status === 'SOLVED') {
      return (
        <span title="Solved">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </span>
      );
    }
    if (status === 'ATTEMPTED') {
      return (
        <span title="Attempted">
          <Clock className="w-5 h-5 text-amber-400" />
        </span>
      );
    }
    return (
      <span title="Todo">
        <Circle className="w-5 h-5 text-slate-600 hover:text-slate-400 transition-colors" />
      </span>
    );
  };

  const percentSolved = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-200">
      {/* Top Navigation Bar */}
      <header className="border-b border-[#1E293B] bg-[#0E1526]/80 backdrop-blur sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1"
            >
              Dashboard
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Code2 className="w-4 h-4" />
              </span>
              Coding Practice Hub
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
              42 FAANG Curated
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="text-xs border-slate-700 hover:bg-slate-800"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Hero Section & Progress Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-[#111827] via-[#131D33] to-[#1E1B4B]/40 border border-indigo-500/20 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Code2 className="w-48 h-48 text-indigo-400" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Topic-Wise Technical Mastery
            </div>

            <h2 className="text-2xl font-bold text-white">
              Master the Top 42 FAANG Interview Algorithms
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Targeted algorithm & data structure exercises featuring progressive reasoning capture,
              conceptual hints without giving away solutions, and real-world boundary test case validation.
            </p>

            <div className="pt-2 flex flex-wrap gap-2">
              {['Google', 'Amazon', 'Meta', 'Apple', 'Netflix'].map((company) => (
                <button
                  key={company}
                  onClick={() => setSelectedCompany(selectedCompany === company ? 'All' : company)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                    selectedCompany === company
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/30'
                      : 'bg-[#0B1020] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {company} Shortlist
                </button>
              ))}
            </div>
          </div>

          {/* Progress Card */}
          <Card className="bg-[#111827] border-[#1E293B] flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Your Progress
                </CardTitle>
                <span className="text-xs font-bold text-cyan-400">{percentSolved}% Completed</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${percentSolved}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-2">
                <div className="p-2 rounded-lg bg-[#0B1020] border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Solved</span>
                  <p className="text-lg font-bold text-emerald-400">{stats.solved}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0B1020] border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Attempted</span>
                  <p className="text-lg font-bold text-amber-400">{stats.attempted}</p>
                </div>
                <div className="p-2 rounded-lg bg-[#0B1020] border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total</span>
                  <p className="text-lg font-bold text-white">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters Bar */}
        <div className="space-y-4 bg-[#111827] p-5 rounded-xl border border-[#1E293B]">
          {/* Search & Difficulty / Status row */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search questions by title, topic, or LeetCode # (e.g. 1, Two Sum, Graphs)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#0B1020] border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Difficulty Dropdown */}
              <div className="flex items-center bg-[#0B1020] border border-slate-800 rounded-lg p-1 text-xs">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-3 py-1 rounded-md transition-all font-medium ${
                      selectedDifficulty === diff
                        ? 'bg-slate-700 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              {/* Status Filter */}
              <div className="flex items-center bg-[#0B1020] border border-slate-800 rounded-lg p-1 text-xs">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'SOLVED', label: 'Solved' },
                  { id: 'UNSOLVED', label: 'Todo' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setSelectedStatus(st.id)}
                    className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                      selectedStatus === st.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {(selectedCompany !== 'All' ||
                selectedDifficulty !== 'All' ||
                selectedCategory !== 'All' ||
                selectedStatus !== 'ALL' ||
                searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCompany('All');
                    setSelectedDifficulty('All');
                    setSelectedCategory('All');
                    setSelectedStatus('ALL');
                    setSearchQuery('');
                  }}
                  className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                  title="Reset Filters"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Topic Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-thin">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1 shrink-0 mr-2">
              <Layers className="w-3.5 h-3.5" /> Topic:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1 rounded-full whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-semibold'
                    : 'bg-[#0B1020] text-slate-400 border-slate-800/80 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Problems List Table */}
        <div className="bg-[#111827] rounded-xl border border-[#1E293B] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1E293B] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Problems</span>
              <span className="text-xs text-slate-400">({problems.length} found)</span>
            </div>
          </div>

          {isLoading ? (
            <div className="p-16 text-center text-slate-400 space-y-3">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm">Loading practice problems...</p>
            </div>
          ) : problems.length === 0 ? (
            <div className="p-16 text-center space-y-3 text-slate-400">
              <Code2 className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-base font-semibold text-slate-300">No problems match your filters</p>
              <p className="text-xs text-slate-500">Try adjusting your topic, company, or search filters.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCompany('All');
                  setSelectedDifficulty('All');
                  setSelectedCategory('All');
                  setSelectedStatus('ALL');
                  setSearchQuery('');
                }}
                className="mt-2 text-xs"
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#1E293B]">
              {problems.map((problem) => (
                <div
                  key={problem.id}
                  onClick={() => navigate(`/practice/${problem.slug}`)}
                  className="px-6 py-4 flex items-center justify-between hover:bg-[#151F36] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0 pr-4">
                    <div className="shrink-0">{getStatusIcon(problem.status)}</div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-slate-500">
                          #{problem.leetcodeId}
                        </span>
                        <h3 className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          {problem.title}
                        </h3>
                        {getDifficultyBadge(problem.difficulty)}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
                        <span className="px-2 py-0.5 rounded bg-[#0B1020] border border-slate-800 text-[11px] text-slate-300">
                          {problem.category}
                        </span>

                        <div className="flex items-center gap-1 text-[11px]">
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span className="text-slate-400">
                            {problem.companies.slice(0, 3).join(', ')}
                            {problem.companies.length > 3 && ` +${problem.companies.length - 3}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-slate-700 group-hover:border-cyan-500/50 group-hover:bg-cyan-500/10 group-hover:text-cyan-300 text-xs flex items-center gap-1.5 transition-all"
                    >
                      <span>{problem.status === 'SOLVED' ? 'Review' : 'Solve'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
