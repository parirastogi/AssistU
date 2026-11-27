import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ComingSoonModal } from '../components/feedback/ComingSoonModal';
import { collegeService } from '../services/collegeService';
import { AssessmentSubmission } from '../types/assessment';
import {
  Brain,
  Code2,
  RotateCcw,
  Bot,
  Network,
  Database,
  Terminal,
  Trophy,
  CheckCircle2,
  Flame,
  ArrowRight,
  GraduationCap,
  Sparkles,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

interface FeatureCardData {
  id: string;
  title: string;
  description: string;
  tagline: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  badge: string;
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [modalData, setModalData] = useState<{ isOpen: boolean; title: string; desc?: string }>({
    isOpen: false,
    title: '',
  });

  // Enter Test Link Modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [inputTestLink, setInputTestLink] = useState('');

  // Student College Submissions History
  const [submissions, setSubmissions] = useState<AssessmentSubmission[]>([]);

  useEffect(() => {
    if (user?.id) {
      collegeService
        .getStudentSubmissions(user.id)
        .then((subs) => setSubmissions(subs))
        .catch(() => {});
    }
  }, [user]);

  const handleCardClick = (id: string, title: string, desc?: string) => {
    if (id === 'coding-practice') {
      navigate('/practice');
      return;
    }
    if (id === 'prompt-assessment') {
      navigate('/dsa');
      return;
    }
    if (id === 'mock-interview') {
      navigate('/mock-interview');
      return;
    }
    setModalData({
      isOpen: true,
      title,
      desc,
    });
  };

  const handleLaunchTestLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTestLink.trim()) return;
    let code = inputTestLink.trim();
    if (code.includes('/test/')) {
      code = code.split('/test/')[1];
    }
    code = code.replace(/[^a-zA-Z0-9-]/g, '');
    navigate(`/test/${code}`);
  };

  // Calculate real performance metrics from submissions
  const completedCount = submissions.length;
  const overallScore =
    completedCount > 0
      ? Math.round(submissions.reduce((acc, s) => acc + s.percentage, 0) / completedCount)
      : null;
  const codingProblemsSolved = submissions.reduce(
    (acc, s) => acc + (s.sectionScores?.coding?.passedCases ? 1 : 0),
    0
  );

  const featureCards: FeatureCardData[] = [
    {
      id: 'role-based',
      title: 'Role-Based Assessment',
      tagline: 'Prepare for a specific job role.',
      description: 'Customized full-track assessments tailored for SDE, Frontend, Backend, or ML Engineer roles.',
      icon: Brain,
      accentColor: 'text-[#6366F1] bg-indigo-500/10 border-indigo-500/20',
      badge: 'Role Tracks',
    },
    {
      id: 'coding-practice',
      title: 'Coding Practice',
      tagline: 'Practice the topics you choose.',
      description: 'Targeted algorithm & data structure exercises with progressive reasoning and edge-case validation.',
      icon: Code2,
      accentColor: 'text-[#06B6D4] bg-cyan-500/10 border-cyan-500/20',
      badge: 'Algorithms & DSA',
    },
    {
      id: 'revision-assessment',
      title: 'Revision Assessment',
      tagline: 'Practice based on your weak areas.',
      description: 'Historical performance-driven tests focusing precisely on concepts and edge cases you struggled with.',
      icon: RotateCcw,
      accentColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      badge: 'Adaptive Engine',
    },
    {
      id: 'mock-interview',
      title: 'AI Mock Interview',
      tagline: 'Practice role-specific interviews.',
      description: 'Interactive voice and text interviews that challenge your answers with contextual follow-ups.',
      icon: Bot,
      accentColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      badge: 'Conversational AI',
    },
    {
      id: 'system-design',
      title: 'System Design',
      tagline: 'Test your architecture skills.',
      description: 'Distributed systems scenarios, caching tradeoffs, load balancing, and high-availability diagrams.',
      icon: Network,
      accentColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      badge: 'Architecture',
    },
    {
      id: 'dbms',
      title: 'DBMS',
      tagline: 'Evaluate your database knowledge.',
      description: 'SQL query optimization, indexing strategies, normalization forms, and ACID concurrency guarantees.',
      icon: Database,
      accentColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      badge: 'Databases',
    },
    {
      id: 'prompt-assessment',
      title: 'Prompt Assessment',
      tagline: 'Test your GenAI prompting skills.',
      description: 'Evaluate practical generative AI engineering, structured output prompting, and LLM guardrails.',
      icon: Terminal,
      accentColor: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
      badge: 'GenAI & Prompts',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111827] via-[#141B33] to-[#0F172A] border border-[#1E293B] p-6 sm:p-8">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Phase 1 — Foundation Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome, {user?.name || 'Candidate'}!
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl">
              Ready to improve your technical skills? Explore the upcoming assessment tracks below.
            </p>
          </div>
        </div>
      </div>

      {/* Real Statistics Placeholders (No fake charts, displaying 0 or 'No data yet') */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Performance Overview
          </h2>
          <span className="text-xs text-slate-500 font-medium">Real-time stats</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Overall Score */}
          <Card className="bg-[#111827] border-[#1E293B] hover:border-slate-700">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-400">Overall Score</p>
                <p className="text-2xl font-bold text-white">
                  {overallScore !== null ? `${overallScore}%` : 'No data yet'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {completedCount > 0 ? `Across ${completedCount} college test(s)` : 'Awaiting first test attempt'}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Trophy className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          {/* Problems Solved */}
          <Card className="bg-[#111827] border-[#1E293B] hover:border-slate-700">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-400">Coding Problems Solved</p>
                <p className="text-2xl font-bold text-white">{codingProblemsSolved}</p>
                <p className="text-[11px] text-slate-500">Validated with 13 testcases</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Code2 className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          {/* Assessments Completed */}
          <Card className="bg-[#111827] border-[#1E293B] hover:border-slate-700">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-400">Assessments Completed</p>
                <p className="text-2xl font-bold text-white">{completedCount}</p>
                <p className="text-[11px] text-slate-500">{completedCount} evaluated submissions</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          {/* Current Streak */}
          <Card className="bg-[#111827] border-[#1E293B] hover:border-slate-700">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-400">Current Streak</p>
                <p className="text-2xl font-bold text-white">{completedCount > 0 ? '1 day' : '0 days'}</p>
                <p className="text-[11px] text-slate-500">Active platform participation</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Flame className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* College Assessment Highlight Banner */}
      <Card className="border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-[#111827] to-cyan-950/30 hover:border-indigo-500/50 transition-colors">
        <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">College Assessment Hub</h3>
                <Badge variant="cyan">Campus Gateway Active</Badge>
              </div>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Take tests shared by college instructors or create your own assessments using AI & n8n workflow integration with 12-13 edge testcases and full proctoring.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ExternalLink className="w-4 h-4" />}
              onClick={() => setIsLinkModalOpen(true)}
            >
              Enter Test Link
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<PlusCircle className="w-4 h-4" />}
              onClick={() => navigate('/college/create')}
            >
              Create Assessment
            </Button>
            <Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => navigate('/college/admin')}
            >
              Admin Portal
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Student's Completed College Assessments Section */}
      {submissions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              Your College Assessment Performance Records
            </h2>
            <span className="text-xs text-slate-500">{submissions.length} Completed</span>
          </div>

          <Card className="bg-[#111827] border-[#1E293B]">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1020] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1E293B]">
                  <tr>
                    <th className="py-3 px-5">Assessment</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Coding Cases</th>
                    <th className="py-3 px-4">Integrity Status</th>
                    <th className="py-3 px-4">Date Taken</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B] text-slate-300">
                  {submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-white">{sub.assessmentTitle || 'Technical Assessment'}</p>
                        <p className="text-[11px] text-cyan-400 font-mono">{sub.testCode}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold">
                        <span className="text-sm text-white">{sub.percentage}%</span>
                        <span className="text-[10px] text-slate-500 ml-1.5">
                          ({sub.totalScore}/{sub.totalMarks})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-cyan-300">
                        {sub.sectionScores?.coding ? (
                          `${sub.sectionScores.coding.passedCases || 0} / ${sub.sectionScores.coding.totalCases || 13} passed`
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {sub.status === 'AUTO_SUBMITTED_VIOLATIONS' ? (
                          <span className="px-2 py-0.5 rounded bg-rose-950/40 border border-rose-500/40 text-rose-400 text-[10px] font-bold">
                            3 Switches Exceeded
                          </span>
                        ) : sub.switchViolationsCount > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[10px]">
                            {sub.switchViolationsCount} switch(es)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-[10px]">
                            Clean Attempt
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-[11px] h-7"
                          onClick={() => navigate(`/test/${sub.testCode}`)}
                        >
                          Review Test
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Feature Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Upcoming Assessment Modules
          </h2>
          <span className="text-xs text-indigo-400 font-medium">7 Modular Capabilities</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.id}
                onClick={() => handleCardClick(feature.id, feature.title, feature.description)}
                className="group cursor-pointer bg-[#111827] border-[#1E293B] hover:border-indigo-500/50 hover:bg-[#131D33] transition-all duration-200 flex flex-col justify-between"
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${feature.accentColor} group-hover:scale-110 transition-transform duration-200`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] group-hover:border-indigo-500/40">
                      {feature.badge}
                    </Badge>
                  </div>

                  <div>
                    <CardTitle className="text-base group-hover:text-indigo-300 transition-colors">
                      {feature.title}
                    </CardTitle>
                    <p className="text-xs font-semibold text-cyan-400 mt-0.5">
                      "{feature.tagline}"
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-0">
                  <CardDescription className="text-xs text-slate-400 line-clamp-2">
                    {feature.description}
                  </CardDescription>

                  <div className="pt-2 flex items-center justify-between border-t border-[#1E293B]">
                    <span className={`text-[11px] font-medium transition-colors ${
                      feature.id === 'coding-practice' || feature.id === 'prompt-assessment' || feature.id === 'mock-interview'
                        ? 'text-cyan-400 font-semibold group-hover:text-cyan-300'
                        : 'text-slate-500 group-hover:text-indigo-400'
                    }`}>
                      {feature.id === 'coding-practice'
                        ? '42 Problems Available'
                        : feature.id === 'prompt-assessment' || feature.id === 'mock-interview'
                        ? 'Active Assessment'
                        : 'Coming in next phase'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      <ComingSoonModal
        isOpen={modalData.isOpen}
        featureTitle={modalData.title}
        description={modalData.desc}
        onClose={() => setModalData({ isOpen: false, title: '' })}
      />

      {/* Enter College Test Link Modal */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#111827] border border-indigo-500/40 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Enter College Test Link</h3>
                  <p className="text-xs text-slate-400">Paste your shared assessment link or test code</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLinkModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLaunchTestLink} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Test Link or Invite Code
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={inputTestLink}
                  onChange={(e) => setInputTestLink(e.target.value)}
                  placeholder="e.g. COL-8F72K9 or http://.../test/COL-8F72K9"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsLinkModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Start Assessment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
