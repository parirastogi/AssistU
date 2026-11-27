import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mockInterviewService } from '../../services/mockInterviewService';
import {
  MockInterviewHistoryItem,
  MockInterviewResult,
  MockInterviewSession,
} from '../../types/mockInterview';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  History,
  Loader2,
  MessageSquare,
  PlusCircle,
  Target,
  TrendingUp,
} from 'lucide-react';

export const MockInterviewResultsPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [session, setSession] = useState<MockInterviewSession | null>(null);
  const [result, setResult] = useState<MockInterviewResult | null>(null);
  const [history, setHistory] = useState<MockInterviewHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionId) {
      loadData(sessionId);
    }
  }, [sessionId]);

  const loadData = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const [resPayload, historyItems] = await Promise.all([
        mockInterviewService.getResults(id),
        mockInterviewService.listSessions().catch(() => []),
      ]);
      setSession(resPayload.session);
      setResult(resPayload.result);
      setHistory(historyItems);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to load mock interview results.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        <p className="text-sm">Loading interview evaluation report...</p>
      </div>
    );
  }

  if (error || !result || !session) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-4">
        <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Interview Report Unavailable</p>
            <p className="text-xs mt-1">{error || 'Results could not be retrieved.'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigate('/mock-interview')}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to Mock Interview Setup
          </Button>
          {sessionId && (
            <Button
              variant="primary"
              onClick={() => navigate(`/mock-interview/session/${sessionId}`)}
            >
              Return to Interview Room
            </Button>
          )}
        </div>
      </div>
    );
  }

  const criterionSummary = [
    { label: 'Technical Correctness', score: result.technicalScore },
    { label: 'Conceptual Understanding', score: result.conceptualScore },
    { label: 'Problem-Solving Ability', score: result.problemSolvingScore },
    { label: 'Answer Relevance', score: result.relevanceScore },
    { label: 'Communication Clarity', score: result.communicationScore },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111827] via-[#132238] to-[#0F172A] border border-[#1E293B] p-6 sm:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">Completed</Badge>
              <Badge variant="primary">{session.jobRole}</Badge>
              <Badge variant="outline">{session.experienceLevel}</Badge>
              <Badge variant="cyan">{session.interviewType}</Badge>
              <Badge variant="default">{session.interviewMode} Mode</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
              <Award className="w-8 h-8 text-emerald-400 shrink-0" />
              Mock Interview Performance Report
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              {result.executiveSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="outline"
              onClick={() => navigate('/mock-interview')}
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              New Interview
            </Button>
          </div>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#111827] border-emerald-500/30">
          <CardContent className="p-5 space-y-1">
            <p className="text-xs font-medium text-slate-400">Overall Interview Score</p>
            <p className="text-3xl font-extrabold text-emerald-400 font-mono">
              {result.overallScore}
              <span className="text-sm text-slate-500 font-normal">/100</span>
            </p>
            <p className="text-xs text-emerald-300 font-semibold">{result.readinessLevel}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 space-y-1">
            <p className="text-xs font-medium text-slate-400">Technical Performance</p>
            <p className="text-3xl font-extrabold text-indigo-400 font-mono">
              {result.technicalScore}
              <span className="text-sm text-slate-500 font-normal">/100</span>
            </p>
            <p className="text-xs text-slate-500">Conceptual depth: {result.conceptualScore}%</p>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 space-y-1">
            <p className="text-xs font-medium text-slate-400">Communication Performance</p>
            <p className="text-3xl font-extrabold text-cyan-400 font-mono">
              {result.communicationScore}
              <span className="text-sm text-slate-500 font-normal">/100</span>
            </p>
            <p className="text-xs text-slate-500">Relevance: {result.relevanceScore}%</p>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 space-y-1">
            <p className="text-xs font-medium text-slate-400">Questions Evaluated</p>
            <p className="text-3xl font-extrabold text-white font-mono">
              {result.questionBreakdown.length}
            </p>
            <p className="text-xs text-slate-500">
              Difficulty: {session.initialDifficulty} → {session.currentDifficulty}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Rubric Breakdown + Key Takeaways */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 bg-[#111827] border-[#1E293B]">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              5-Criterion Rubric Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {criterionSummary.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{item.label}</span>
                  <span className="font-mono font-bold text-white">{item.score}/100</span>
                </div>
                <div className="h-2 rounded-full bg-[#0B1020] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.score >= 75
                        ? 'bg-emerald-500'
                        : item.score >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Observed Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                {result.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Observed Weaknesses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                {result.weaknesses.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-amber-400 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                {result.areasForImprovement.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-cyan-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Personalized Learning Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                {result.learningSuggestions.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Question-by-Question Feedback */}
      <Card className="bg-[#111827] border-[#1E293B]">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            Individual Question Feedback
          </CardTitle>
          <CardDescription>
            Detailed evidence-backed evaluation for each question and follow-up turn.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {result.questionBreakdown.map((item) => (
            <div
              key={item.turnNumber}
              className="p-5 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">Question {item.turnNumber}</Badge>
                    <Badge variant="outline">{item.questionType}</Badge>
                    <Badge variant="cyan">{item.topic}</Badge>
                    <Badge variant="default">{item.difficulty}</Badge>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {item.questionText}
                  </h3>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-sm font-bold shrink-0">
                  {item.overallScore}/100
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#111827] border border-[#1E293B] text-xs text-slate-300 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Candidate Response
                </span>
                <p className="leading-relaxed whitespace-pre-wrap">{item.answerText}</p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-cyan-300">Evaluator Summary:</strong>{' '}
                {item.evaluatorSummary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                <div className="p-2 rounded-lg bg-[#111827] border border-[#1E293B]">
                  <span className="text-slate-400 block">Technical</span>
                  <span className="font-mono font-bold text-white">
                    {item.criterionScores.technicalCorrectness}%
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#111827] border border-[#1E293B]">
                  <span className="text-slate-400 block">Relevance</span>
                  <span className="font-mono font-bold text-white">
                    {item.criterionScores.relevance}%
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#111827] border border-[#1E293B]">
                  <span className="text-slate-400 block">Conceptual</span>
                  <span className="font-mono font-bold text-white">
                    {item.criterionScores.conceptualUnderstanding}%
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#111827] border border-[#1E293B]">
                  <span className="text-slate-400 block">Problem Solving</span>
                  <span className="font-mono font-bold text-white">
                    {item.criterionScores.problemSolvingAbility}%
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-[#111827] border border-[#1E293B]">
                  <span className="text-slate-400 block">Communication</span>
                  <span className="font-mono font-bold text-white">
                    {item.criterionScores.communicationClarity}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {item.strengths.length > 0 && (
                  <div>
                    <p className="font-bold text-emerald-400 mb-1">Strengths</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {item.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.improvementSuggestions.length > 0 && (
                  <div>
                    <p className="font-bold text-amber-400 mb-1">Suggestions</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {item.improvementSuggestions.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Interview History Table */}
      {history.length > 0 && (
        <Card className="bg-[#111827] border-[#1E293B]">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-400" />
              Past Mock Interview History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B1020] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1E293B]">
                <tr>
                  <th className="py-3 px-5">Role & Track</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Overall</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B] text-slate-300">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-5">
                      <p className="font-semibold text-white">{item.jobRole}</p>
                      <p className="text-[11px] text-slate-400">
                        {item.experienceLevel} • {item.interviewType}
                      </p>
                    </td>
                    <td className="py-3 px-4">{item.interviewMode}</td>
                    <td className="py-3 px-4">
                      <Badge variant={item.status === 'completed' ? 'success' : 'warning'}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      {item.overallScore !== null ? `${item.overallScore}/100` : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(item.startedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-5 text-right">
                      {item.status === 'completed' ? (
                        <Button
                          size="sm"
                          variant={item.id === session.id ? 'secondary' : 'outline'}
                          onClick={() => navigate(`/mock-interview/results/${item.id}`)}
                        >
                          {item.id === session.id ? 'Current' : 'View'}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => navigate(`/mock-interview/session/${item.id}`)}
                        >
                          Resume
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
