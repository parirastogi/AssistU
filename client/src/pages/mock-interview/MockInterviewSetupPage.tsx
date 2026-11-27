import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockInterviewService } from '../../services/mockInterviewService';
import {
  ExperienceLevel,
  InterviewDifficulty,
  InterviewMode,
  InterviewType,
  JobRole,
  MockInterviewHistoryItem,
  ResumeProfile,
} from '../../types/mockInterview';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  AlertCircle,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Mic,
  MessageSquare,
  Play,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const JOB_ROLE_OPTIONS: Array<{ value: JobRole; subtitle: string }> = [
  { value: 'SDE', subtitle: 'DSA, systems, debugging & engineering tradeoffs' },
  { value: 'Java Developer', subtitle: 'JVM, Spring Boot, concurrency & backend design' },
  { value: 'Python Developer', subtitle: 'Python internals, APIs, async & data pipelines' },
  { value: 'Full Stack Developer', subtitle: 'React, TypeScript, REST APIs, DBs & auth' },
  { value: 'AI/ML Engineer', subtitle: 'ML fundamentals, LLMs, evaluation & MLOps' },
];

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const DIFFICULTIES: InterviewDifficulty[] = ['Easy', 'Medium', 'Hard'];
const INTERVIEW_TYPES: Array<{ value: InterviewType; label: string; desc: string }> = [
  { value: 'Technical', label: 'Technical', desc: 'Architecture, fundamentals, debugging & depth' },
  { value: 'HR', label: 'HR / Behavioral', desc: 'Ownership, teamwork, conflict & communication' },
  { value: 'Mixed', label: 'Mixed', desc: 'Balanced technical, resume & behavioral round' },
];
const QUESTION_COUNTS = [5, 6, 8];

export const MockInterviewSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Interview configuration state
  const [jobRole, setJobRole] = useState<JobRole>('SDE');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermediate');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>('Medium');
  const [interviewType, setInterviewType] = useState<InterviewType>('Mixed');
  const [interviewMode, setInterviewMode] = useState<InterviewMode>('Text');
  const [totalPlannedQuestions, setTotalPlannedQuestions] = useState<number>(6);

  // Resume state
  const [resumeId, setResumeId] = useState<string | undefined>(undefined);
  const [resumeProfile, setResumeProfile] = useState<ResumeProfile | null>(null);
  const [retentionPolicy, setRetentionPolicy] = useState<string>('');
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // Session creation & history state
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [history, setHistory] = useState<MockInterviewHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isSpeechRecognitionSupported =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition);

  const isSpeechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      setHistoryError(null);
      const items = await mockInterviewService.listSessions();
      setHistory(items);
    } catch (err: unknown) {
      setHistoryError(err instanceof Error ? err.message : 'Unable to load interview history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setResumeError(null);

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setResumeError('Invalid file type. Please upload a PDF (.pdf) file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeError('Resume file exceeds the 5 MB size limit.');
      return;
    }

    try {
      setIsParsingResume(true);
      const parsed = await mockInterviewService.parseResume(file);
      setResumeId(parsed.resumeId);
      setResumeProfile(parsed.profile);
      setRetentionPolicy(parsed.retentionPolicy);
    } catch (err: unknown) {
      setResumeId(undefined);
      setResumeProfile(null);
      setResumeError(
        err instanceof Error ? err.message : 'Failed to parse PDF resume on the server.'
      );
    } finally {
      setIsParsingResume(false);
    }
  };

  const handleRemoveResume = () => {
    setResumeId(undefined);
    setResumeProfile(null);
    setRetentionPolicy('');
    setResumeError(null);
  };

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    setStartError(null);

    if (!jobRole || !experienceLevel || !difficulty || !interviewType || !interviewMode) {
      setStartError('Please complete all interview configuration fields before starting.');
      return;
    }

    try {
      setIsStarting(true);
      const created = await mockInterviewService.createSession({
        jobRole,
        experienceLevel,
        difficulty,
        interviewType,
        interviewMode,
        totalPlannedQuestions,
        resumeId,
        resumeProfile: resumeProfile || undefined,
      });

      navigate(`/mock-interview/session/${created.session.id}`);
    } catch (err: unknown) {
      setStartError(
        err instanceof Error
          ? err.message
          : 'Failed to start interview session. Please try again.'
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      setDeletingId(sessionId);
      await mockInterviewService.deleteSession(sessionId);
      setHistory((prev) => prev.filter((item) => item.id !== sessionId));
    } catch (err: unknown) {
      setHistoryError(err instanceof Error ? err.message : 'Failed to delete session.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-14">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111827] via-[#131F38] to-[#0F172A] border border-[#1E293B] p-6 sm:p-8">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 -mb-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Adaptive Conversational AI + Resume Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Bot className="w-8 h-8 text-emerald-400 shrink-0" />
              AI Mock Interview Studio
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
              Practice realistic 1-on-1 technical and HR interviews with contextual follow-up questions,
              adaptive difficulty scaling, and evidence-backed multi-criterion evaluation.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-[#0B1020]/80 border border-[#1E293B] text-xs">
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Completed</p>
              <p className="text-white font-bold text-base">
                {history.filter((h) => h.status === 'completed').length} Sessions
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#0B1020]/80 border border-[#1E293B] text-xs">
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Avg Score</p>
              <p className="text-emerald-400 font-bold text-base">
                {(() => {
                  const scored = history.filter((h) => h.overallScore !== null);
                  if (scored.length === 0) return 'N/A';
                  const avg = Math.round(
                    scored.reduce((sum, h) => sum + (h.overallScore || 0), 0) / scored.length
                  );
                  return `${avg}/100`;
                })()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interview Setup Form */}
        <form onSubmit={handleStartInterview} className="lg:col-span-7 space-y-6">
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="w-5 h-5 text-indigo-400" />
                1. Interview Configuration
              </CardTitle>
              <CardDescription>
                Tailor your target role, depth, interview round focus, and interaction mode.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Job Role */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Target Job Role
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {JOB_ROLE_OPTIONS.map((opt) => {
                    const selected = jobRole === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setJobRole(opt.value)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          selected
                            ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-sm shadow-indigo-500/20'
                            : 'bg-[#0B1020] border-[#1E293B] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{opt.value}</span>
                          {selected && <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{opt.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Experience Level & Starting Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Experience Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExperienceLevel(lvl)}
                        className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-all ${
                          experienceLevel === lvl
                            ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                            : 'bg-[#0B1020] border-[#1E293B] text-slate-400 hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Initial Difficulty
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTIES.map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-all ${
                          difficulty === diff
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                            : 'bg-[#0B1020] border-[#1E293B] text-slate-400 hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Adapts automatically based on your evaluated responses.
                  </p>
                </div>
              </div>

              {/* Interview Type */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Interview Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INTERVIEW_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setInterviewType(t.value)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        interviewType === t.value
                          ? 'bg-indigo-600/15 border-indigo-500 text-white'
                          : 'bg-[#0B1020] border-[#1E293B] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-bold">{t.label}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interview Mode & Length */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Interview Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setInterviewMode('Text')}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                        interviewMode === 'Text'
                          ? 'bg-indigo-600/15 border-indigo-500 text-white'
                          : 'bg-[#0B1020] border-[#1E293B] text-slate-400 hover:text-white'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold">Text</p>
                        <p className="text-[10px] text-slate-400">Typed Q&A</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInterviewMode('Voice')}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                        interviewMode === 'Voice'
                          ? 'bg-emerald-500/15 border-emerald-500 text-white'
                          : 'bg-[#0B1020] border-[#1E293B] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Mic className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold">Voice</p>
                        <p className="text-[10px] text-slate-400">Speech + Fallback</p>
                      </div>
                    </button>
                  </div>
                  {interviewMode === 'Voice' && (
                    <div className="p-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-[11px] text-slate-300 space-y-1">
                      <p>
                        Speech Recognition:{' '}
                        <span
                          className={
                            isSpeechRecognitionSupported
                              ? 'text-emerald-400 font-semibold'
                              : 'text-amber-400 font-semibold'
                          }
                        >
                          {isSpeechRecognitionSupported
                            ? 'Supported in this browser'
                            : 'Not supported in this browser (text fallback active)'}
                        </span>
                      </p>
                      <p>
                        Spoken Questions (SpeechSynthesis):{' '}
                        <span
                          className={
                            isSpeechSynthesisSupported
                              ? 'text-emerald-400 font-semibold'
                              : 'text-amber-400 font-semibold'
                          }
                        >
                          {isSpeechSynthesisSupported ? 'Supported' : 'Unavailable'}
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Session Length
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setTotalPlannedQuestions(cnt)}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-semibold transition-all ${
                          totalPlannedQuestions === cnt
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-[#0B1020] border-[#1E293B] text-slate-400 hover:text-white'
                        }`}
                      >
                        {cnt} Qs
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Includes dynamic contextual follow-up probes.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resume Upload Card */}
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  2. Resume Personalization (Optional)
                </CardTitle>
                <Badge variant="outline">PDF up to 5 MB</Badge>
              </div>
              <CardDescription>
                Upload your resume PDF so questions probe your real skills, technologies, and projects.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResumeUpload}
                className="hidden"
              />

              {!resumeProfile ? (
                <div
                  onClick={() => !isParsingResume && fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#1E293B] hover:border-cyan-500/60 rounded-xl p-6 text-center cursor-pointer bg-[#0B1020]/60 transition-colors"
                >
                  <Upload className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-white">
                    {isParsingResume
                      ? 'Extracting skills, technologies & projects...'
                      : 'Click to upload your resume PDF'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Validated server-side. Text-selectable PDFs only (.pdf, max 5 MB).
                  </p>
                  {isParsingResume && (
                    <div className="mt-3 inline-flex items-center gap-2 text-xs text-cyan-300">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      Analyzing resume content with Gemini...
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#0B1020] border border-emerald-500/30 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{resumeProfile.fileName}</p>
                        <p className="text-[11px] text-slate-400">
                          {resumeProfile.pageCount} page(s) parsed • {resumeProfile.skills.length} skills •{' '}
                          {resumeProfile.projects.length} project(s)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveResume}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Remove parsed resume"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {resumeProfile.summary && (
                    <p className="text-xs text-slate-300 leading-relaxed bg-[#111827] p-3 rounded-lg border border-[#1E293B]">
                      {resumeProfile.summary}
                    </p>
                  )}

                  {(resumeProfile.skills.length > 0 || resumeProfile.technologies.length > 0) && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Extracted Skills & Technologies
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(
                          new Set([...resumeProfile.technologies, ...resumeProfile.skills])
                        )
                          .slice(0, 18)
                          .map((item) => (
                            <Badge key={item} variant="cyan" className="text-[11px]">
                              {item}
                            </Badge>
                          ))}
                      </div>
                    </div>
                  )}

                  {resumeProfile.projects.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Identified Projects
                      </p>
                      <div className="space-y-2">
                        {resumeProfile.projects.slice(0, 4).map((proj, idx) => (
                          <div
                            key={`${proj.name}-${idx}`}
                            className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B] text-xs"
                          >
                            <p className="font-semibold text-white">{proj.name}</p>
                            {proj.description && (
                              <p className="text-slate-400 text-[11px] mt-0.5 line-clamp-2">
                                {proj.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {resumeError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{resumeError}</span>
                </div>
              )}

              <div className="p-3 rounded-lg bg-[#0B1020] border border-[#1E293B] text-[11px] text-slate-400 flex items-start gap-2">
                <Shield className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  {retentionPolicy ||
                    'Privacy Policy: Uploaded PDFs are processed strictly in volatile server memory and discarded immediately after extracting structured skills and projects. Raw PDF files are never stored.'}
                </span>
              </div>
            </CardContent>
          </Card>

          {startError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{startError}</span>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            variant="primary"
            className="w-full"
            isLoading={isStarting}
            disabled={isParsingResume}
            leftIcon={<Play className="w-4 h-4" />}
          >
            {isStarting ? 'Generating Personalized First Question...' : 'Start AI Mock Interview'}
          </Button>
        </form>

        {/* Right: Interview History */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="w-5 h-5 text-emerald-400" />
                Your Interview History
              </CardTitle>
              <CardDescription>
                Resume active interviews or inspect detailed evaluation reports from past sessions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {historyLoading ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Loading your interview sessions...
                </div>
              ) : historyError ? (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  {historyError}
                </div>
              ) : history.length === 0 ? (
                <div className="py-10 text-center space-y-2 bg-[#0B1020]/60 rounded-xl border border-[#1E293B] p-6">
                  <Bot className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-semibold text-slate-300">No mock interviews yet</p>
                  <p className="text-xs text-slate-500">
                    Configure your target role and start your first AI mock interview.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] hover:border-slate-700 transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white">{item.jobRole}</span>
                            <Badge
                              variant={item.status === 'completed' ? 'success' : 'warning'}
                              className="text-[10px]"
                            >
                              {item.status === 'completed' ? 'Completed' : 'In Progress'}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            {item.experienceLevel} • {item.interviewType} • {item.interviewMode} •{' '}
                            {item.currentDifficulty}
                          </p>
                        </div>

                        {item.overallScore !== null && (
                          <div className="text-right shrink-0">
                            <span className="text-lg font-extrabold text-emerald-400 font-mono">
                              {item.overallScore}
                            </span>
                            <span className="text-[10px] text-slate-500">/100</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-[#1E293B]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.startedAt).toLocaleDateString()} • {item.answeredCount}/
                          {item.totalPlannedQuestions} answered
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(item.id)}
                            disabled={deletingId === item.id}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {item.status === 'completed' ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/mock-interview/results/${item.id}`)}
                            >
                              View Report
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              onClick={() => navigate(`/mock-interview/session/${item.id}`)}
                            >
                              Resume
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
