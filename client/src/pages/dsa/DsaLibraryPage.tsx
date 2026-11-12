import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dsaService } from '../../services/dsaService';
import { DsaProblemPublic, Difficulty } from '../../types/dsa';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  Brain,
  Search,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  Code2,
  Terminal,
} from 'lucide-react';

export const DsaLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<DsaProblemPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'default' | 'difficulty-asc' | 'difficulty-desc' | 'time'>('default');
  const [launchingProblemId, setLaunchingProblemId] = useState<string | null>(null);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dsaService.listProblems();
      setProblems(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load DSA problems');
    } finally {
      setLoading(false);
    }
  };

  const handleStartOrResume = async (problemId: string) => {
    try {
      setLaunchingProblemId(problemId);
      const session = await dsaService.createOrGetSession(problemId);
      navigate(`/dsa/workspace/${session.id}`);
    } catch (err: any) {
      alert(`Could not start session: ${err.message}`);
    } finally {
      setLaunchingProblemId(null);
    }
  };

  // Extract unique topics for filter tabs
  const topics = ['All', ...Array.from(new Set(problems.map((p) => p.topic)))];

  // Filter and sort problems
  const filteredProblems = problems.filter((problem) => {
    const matchesSearch =
      problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty =
      selectedDifficulty === 'All' ||
      problem.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();

    const matchesTopic =
      selectedTopic === 'All' ||
      problem.topic.toLowerCase() === selectedTopic.toLowerCase();

    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  const difficultyWeight: Record<Difficulty, number> = {
    Easy: 1,
    Medium: 2,
    Hard: 3,
  };

  const sortedProblems = [...filteredProblems].sort((a, b) => {
    if (sortBy === 'difficulty-asc') {
      return difficultyWeight[a.difficulty] - difficultyWeight[b.difficulty];
    }
    if (sortBy === 'difficulty-desc') {
      return difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty];
    }
    if (sortBy === 'time') {
      return a.estimatedTimeMinutes - b.estimatedTimeMinutes;
    }
    return 0;
  });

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

  const completedCount = problems.filter((p) => p.userSession?.codingStatus === 'passed').length;
  const inProgressCount = problems.filter(
    (p) => p.userSession && p.userSession.codingStatus !== 'passed'
  ).length;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111827] via-[#141B33] to-[#0F172A] border border-[#1E293B] p-6 sm:p-8">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 -mb-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Two-Phase Evaluation: Reasoning ➔ Coding</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Terminal className="w-8 h-8 text-pink-400" />
              DSA Prompting Round Library
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
              Communicate your problem decomposition, algorithmic selection, and complexity analysis to the AI evaluator to unlock the code editor.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="px-4 py-3 rounded-xl bg-[#0B1020]/80 border border-[#1E293B] flex items-center gap-3 text-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                {completedCount}
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Completed</p>
                <p className="text-white font-bold">{completedCount} of {problems.length}</p>
              </div>
            </div>

            <div className="px-4 py-3 rounded-xl bg-[#0B1020]/80 border border-[#1E293B] flex items-center gap-3 text-xs">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                {inProgressCount}
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">In Progress</p>
                <p className="text-white font-bold">{inProgressCount} Sessions</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems by title, topic, or description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111827] border border-[#1E293B] text-white text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Difficulty & Sort Controls */}
          <div className="flex items-center gap-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#111827] border border-[#1E293B] text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-[#111827] border border-[#1E293B] text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="default">Default Order</option>
              <option value="difficulty-asc">Difficulty (Easy ➔ Hard)</option>
              <option value="difficulty-desc">Difficulty (Hard ➔ Easy)</option>
              <option value="time">Estimated Time</option>
            </select>
          </div>
        </div>

        {/* Topic Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTopic(t)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
                selectedTopic === t
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'bg-[#111827] text-slate-400 hover:text-white hover:bg-slate-800 border border-[#1E293B]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Problems Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading DSA problem library...
        </div>
      ) : error ? (
        <div className="p-8 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-400 text-center text-sm">
          {error}
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={fetchProblems}>
              Retry
            </Button>
          </div>
        </div>
      ) : sortedProblems.length === 0 ? (
        <div className="p-12 rounded-xl bg-[#111827] border border-[#1E293B] text-center space-y-3">
          <Layers className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No matching problems found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search query, topic filter, or difficulty settings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedProblems.map((problem) => {
            const hasSession = !!problem.userSession;
            const isCompleted = problem.userSession?.codingStatus === 'passed';
            const reasoningPassed = problem.userSession?.reasoningPassed;

            return (
              <Card
                key={problem.id}
                className="bg-[#111827] border-[#1E293B] hover:border-indigo-500/50 hover:bg-[#131D33] transition-all flex flex-col justify-between group"
              >
                <div className="p-6 space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {getDifficultyBadge(problem.difficulty)}
                      <span className="text-[11px] font-semibold text-slate-400 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700">
                        {problem.topic}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{problem.estimatedTimeMinutes}m</span>
                    </div>
                  </div>

                  {/* Title & Preview */}
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {problem.title}
                    </h3>
                    {problem.subtopic && (
                      <p className="text-xs font-medium text-cyan-400 mt-0.5">
                        {problem.subtopic}
                      </p>
                    )}
                    <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      {problem.description.replace(/[`*#]/g, '')}
                    </p>
                  </div>

                  {/* Status Bar */}
                  <div className="pt-3 border-t border-[#1E293B] flex items-center justify-between text-[11px]">
                    {isCompleted ? (
                      <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed & Solved
                      </span>
                    ) : reasoningPassed ? (
                      <span className="flex items-center gap-1.5 text-indigo-400 font-medium">
                        <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                        Editor Unlocked
                      </span>
                    ) : hasSession ? (
                      <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                        <Brain className="w-3.5 h-3.5 text-amber-400" />
                        Reasoning in Progress
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        Editor Locked
                      </span>
                    )}

                    <span className="text-[10px] text-slate-500 uppercase font-mono">
                      C++ • Java • Py • JS
                    </span>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="p-4 pt-0">
                  <Button
                    variant={isCompleted ? 'outline' : hasSession ? 'primary' : 'primary'}
                    size="sm"
                    className="w-full text-xs"
                    isLoading={launchingProblemId === problem.id}
                    onClick={() => handleStartOrResume(problem.id)}
                    rightIcon={hasSession ? <ArrowRight className="w-3.5 h-3.5" /> : <Brain className="w-3.5 h-3.5" />}
                  >
                    {isCompleted
                      ? 'Review / Re-attempt'
                      : hasSession
                      ? 'Resume Session'
                      : 'Start Prompting Round'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
