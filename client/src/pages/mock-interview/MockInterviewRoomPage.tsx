import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mockInterviewService } from '../../services/mockInterviewService';
import {
  MockInterviewEvaluation,
  MockInterviewSessionDetail,
} from '../../types/mockInterview';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Bot,
  CheckCircle2,
  FileText,
  Flag,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

function getSpeechRecognitionConstructor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as Record<string, unknown>;
  return (
    (win.SpeechRecognition as (new () => BrowserSpeechRecognition) | undefined) ||
    (win.webkitSpeechRecognition as (new () => BrowserSpeechRecognition) | undefined) ||
    null
  );
}

const CRITERION_LABELS: Array<{
  key: keyof MockInterviewEvaluation['criterionScores'];
  label: string;
}> = [
  { key: 'technicalCorrectness', label: 'Technical Correctness' },
  { key: 'relevance', label: 'Relevance' },
  { key: 'conceptualUnderstanding', label: 'Conceptual Understanding' },
  { key: 'problemSolvingAbility', label: 'Problem-Solving Ability' },
  { key: 'communicationClarity', label: 'Communication Clarity' },
];

export const MockInterviewRoomPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<MockInterviewSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Active answer state
  const [answerText, setAnswerText] = useState('');
  const [transcriptEdited, setTranscriptEdited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [readyToComplete, setReadyToComplete] = useState(false);

  // Voice state
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const turnStartTimestampRef = useRef<number>(Date.now());
  const lastSpokenTurnIdRef = useRef<string | null>(null);

  const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
  const isSpeechRecognitionSupported = Boolean(SpeechRecognitionCtor);
  const isSpeechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (sessionId) {
      fetchSession();
    }
    return () => {
      stopVoiceRecognition();
      stopSpeaking();
    };
  }, [sessionId]);

  const fetchSession = async () => {
    if (!sessionId) return;
    try {
      setLoading(true);
      setLoadError(null);
      const data = await mockInterviewService.getSession(sessionId);
      setDetail(data);
      turnStartTimestampRef.current = Date.now();

      if (data.session.status === 'completed' && data.result) {
        navigate(`/mock-interview/results/${sessionId}`, { replace: true });
        return;
      }

      const answeredCount = data.turns.filter((t) => Boolean(t.answer)).length;
      const lastTurn = data.turns[data.turns.length - 1];
      if (
        lastTurn?.answer &&
        data.session.currentTurnNumber >= data.session.totalPlannedQuestions
      ) {
        setReadyToComplete(true);
      } else if (answeredCount >= data.session.totalPlannedQuestions) {
        setReadyToComplete(true);
      }
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load interview session.'
      );
    } finally {
      setLoading(false);
    }
  };

  const activeTurnBundle = detail?.turns.find((t) => !t.answer) || null;
  const activeTurn = activeTurnBundle?.turn || null;
  const completedTurns = detail?.turns.filter((t) => Boolean(t.answer)) || [];
  const latestEvaluation =
    completedTurns.length > 0
      ? completedTurns[completedTurns.length - 1].evaluation
      : null;

  // Speak new question automatically in Voice mode when SpeechSynthesis is available
  useEffect(() => {
    if (
      detail?.session.interviewMode === 'Voice' &&
      autoSpeak &&
      activeTurn &&
      isSpeechSynthesisSupported &&
      lastSpokenTurnIdRef.current !== activeTurn.id
    ) {
      lastSpokenTurnIdRef.current = activeTurn.id;
      speakText(activeTurn.questionText);
    }
  }, [activeTurn?.id, detail?.session.interviewMode, autoSpeak]);

  const speakText = (text: string) => {
    if (!isSpeechSynthesisSupported) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (!isSpeechSynthesisSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setIsSpeaking(false);
  };

  const startVoiceRecognition = async () => {
    setVoiceError(null);
    if (!SpeechRecognitionCtor) {
      setVoiceError(
        'Speech recognition is not supported in this browser. Please type your answer below.'
      );
      return;
    }

    // Request microphone permission proactively when mediaDevices is available
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        setVoiceError(
          'Microphone permission was denied or unavailable. Allow microphone access or use the text input fallback below.'
        );
        return;
      }
    }

    try {
      stopSpeaking();
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: SpeechRecognitionResultEventLike) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += text;
          }
        }
        if (finalChunk.trim()) {
          setAnswerText((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
        }
        setInterimTranscript(interimChunk);
      };

      recognition.onerror = (event: { error: string }) => {
        const errCode = event.error;
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setVoiceError(
            'Microphone access was blocked by the browser. Please enable microphone permissions or type your response.'
          );
        } else if (errCode === 'no-speech') {
          setVoiceError('No speech detected. Speak clearly into your microphone or type below.');
        } else if (errCode !== 'aborted') {
          setVoiceError(`Voice recognition error (${errCode}). You can continue typing your answer.`);
        }
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setVoiceError('Unable to start browser speech recognition. Please use text input.');
      setIsListening(false);
    }
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || !detail || !activeTurn) return;

    stopVoiceRecognition();
    stopSpeaking();
    setSubmitError(null);

    const combinedText = `${answerText} ${interimTranscript}`.trim();
    if (combinedText.length < 5) {
      setSubmitError('Please enter or record a fuller answer (at least 5 characters) before submitting.');
      return;
    }

    const durationSec = Math.max(
      1,
      Math.round((Date.now() - turnStartTimestampRef.current) / 1000)
    );

    try {
      setIsSubmitting(true);
      const outcome = await mockInterviewService.submitAnswer(sessionId, {
        turnId: activeTurn.id,
        answerText: combinedText,
        inputMode: detail.session.interviewMode,
        transcriptEdited,
        responseDurationSeconds: durationSec,
      });

      setDetail((prev) => {
        if (!prev) return prev;
        const updatedTurns = prev.turns.map((bundle) =>
          bundle.turn.id === activeTurn.id
            ? {
                turn: bundle.turn,
                answer: outcome.answer,
                evaluation: outcome.evaluation,
              }
            : bundle
        );

        if (outcome.nextTurn) {
          updatedTurns.push({
            turn: outcome.nextTurn,
            answer: null,
            evaluation: null,
          });
        }

        return {
          ...prev,
          session: outcome.session,
          turns: updatedTurns,
        };
      });

      setAnswerText('');
      setInterimTranscript('');
      setTranscriptEdited(false);
      turnStartTimestampRef.current = Date.now();

      if (outcome.isInterviewReadyToComplete || !outcome.nextTurn) {
        setReadyToComplete(true);
      }
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Failed to evaluate your answer. Your draft is preserved—please try submitting again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteInterview = async () => {
    if (!sessionId) return;
    stopVoiceRecognition();
    stopSpeaking();
    setSubmitError(null);

    try {
      setIsCompleting(true);
      await mockInterviewService.completeSession(sessionId);
      navigate(`/mock-interview/results/${sessionId}`);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to finalize interview report.'
      );
    } finally {
      setIsCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        <p className="text-sm">Loading your interview room...</p>
      </div>
    );
  }

  if (loadError || !detail) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-4">
        <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Could not load mock interview</p>
            <p className="text-xs mt-1">{loadError || 'Session not found.'}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate('/mock-interview')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Back to Mock Interview Setup
        </Button>
      </div>
    );
  }

  const { session } = detail;
  const answeredCount = completedTurns.length;
  const progressPercent = Math.min(
    100,
    Math.round((answeredCount / session.totalPlannedQuestions) * 100)
  );
  const currentQuestionNum = activeTurn
    ? activeTurn.turnNumber
    : Math.min(answeredCount, session.totalPlannedQuestions);

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-14">
      {/* Top Session Bar */}
      <div className="rounded-2xl bg-[#111827] border border-[#1E293B] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/mock-interview')}
              className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Setup
            </button>
            <Badge variant="primary">{session.jobRole}</Badge>
            <Badge variant="outline">{session.experienceLevel}</Badge>
            <Badge variant="cyan">{session.interviewType}</Badge>
            <Badge variant={session.interviewMode === 'Voice' ? 'success' : 'default'}>
              {session.interviewMode} Mode
            </Badge>
            <Badge variant="warning">Difficulty: {session.currentDifficulty}</Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="font-semibold text-white">
              Question {currentQuestionNum} of {session.totalPlannedQuestions}
            </span>
            <span>•</span>
            <span>{answeredCount} answered & evaluated</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-40 h-2 rounded-full bg-[#0B1020] border border-[#1E293B] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <Button
            type="button"
            size="sm"
            variant={readyToComplete ? 'primary' : 'outline'}
            onClick={handleCompleteInterview}
            disabled={answeredCount === 0 || isSubmitting || isCompleting}
            isLoading={isCompleting}
            leftIcon={<Flag className="w-3.5 h-3.5" />}
          >
            {isCompleting ? 'Generating Final Report...' : 'Finish & View Results'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interview Workspace */}
        <div className="lg:col-span-8 space-y-5">
          {/* Previous Turns History */}
          {completedTurns.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Completed Turns ({completedTurns.length})
              </p>
              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                {completedTurns.map(({ turn, answer, evaluation }) => (
                  <div
                    key={turn.id}
                    className="p-4 rounded-xl bg-[#111827]/80 border border-[#1E293B] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-indigo-400">
                            Q{turn.turnNumber}
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            {turn.questionType}
                          </Badge>
                          <Badge variant="default" className="text-[10px]">
                            {turn.topic}
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-white leading-relaxed">
                          {turn.questionText}
                        </p>
                      </div>
                      {evaluation && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold shrink-0">
                          {evaluation.overallScore}/100
                        </span>
                      )}
                    </div>

                    {answer && (
                      <div className="p-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-xs text-slate-300">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                          Your Answer ({answer.inputMode})
                        </span>
                        {answer.answerText}
                      </div>
                    )}

                    {evaluation && (
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        <strong className="text-cyan-300">AI Feedback:</strong>{' '}
                        {evaluation.evaluatorSummary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Question or Completion Card */}
          {readyToComplete || !activeTurn ? (
            <Card className="bg-[#111827] border-emerald-500/40">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-white">All Planned Questions Completed</h2>
                  <p className="text-sm text-slate-400 max-w-lg mx-auto">
                    Your {answeredCount} answers have been evaluated. Generate your comprehensive
                    performance report and personalized learning roadmap.
                  </p>
                </div>
                <Button
                  type="button"
                  size="lg"
                  variant="primary"
                  onClick={handleCompleteInterview}
                  isLoading={isCompleting}
                  leftIcon={<Award className="w-4 h-4" />}
                >
                  Generate Final Interview Report
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-[#111827] border-indigo-500/30 shadow-lg shadow-indigo-500/5">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">Question {activeTurn.turnNumber}</Badge>
                    <Badge variant={activeTurn.isFollowUp ? 'warning' : 'cyan'}>
                      {activeTurn.questionType}
                    </Badge>
                    <Badge variant="outline">{activeTurn.topic}</Badge>
                    <Badge variant="default">{activeTurn.difficulty}</Badge>
                  </div>

                  {session.interviewMode === 'Voice' && isSpeechSynthesisSupported && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking ? stopSpeaking() : speakText(activeTurn.questionText)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1020] border border-[#1E293B] text-xs text-slate-300 hover:text-white"
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                            Stop Audio
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                            Speak Question
                          </>
                        )}
                      </button>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoSpeak}
                          onChange={(e) => setAutoSpeak(e.target.checked)}
                          className="rounded border-slate-700 bg-[#0B1020]"
                        />
                        Auto-speak
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                      {activeTurn.questionText}
                    </p>
                    {activeTurn.contextRationale && (
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{activeTurn.contextRationale}</span>
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Voice Controls Panel (Voice Mode) */}
                {session.interviewMode === 'Voice' && (
                  <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isListening ? 'bg-rose-500 animate-ping' : 'bg-slate-600'
                          }`}
                        />
                        <span className="text-xs font-semibold text-slate-200">
                          {isListening
                            ? 'Listening... speak your answer clearly'
                            : isSpeechRecognitionSupported
                            ? 'Microphone idle — click Start Recording to answer by voice'
                            : 'Browser speech recognition unavailable — text fallback active'}
                        </span>
                      </div>

                      {isSpeechRecognitionSupported && (
                        <div className="flex items-center gap-2">
                          {!isListening ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={startVoiceRecognition}
                              disabled={isSubmitting}
                              leftIcon={<Mic className="w-3.5 h-3.5" />}
                            >
                              Start Recording
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="danger"
                              onClick={stopVoiceRecognition}
                              leftIcon={<MicOff className="w-3.5 h-3.5" />}
                            >
                              Stop Recording
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {!isSpeechRecognitionSupported && (
                      <p className="text-[11px] text-amber-300">
                        Your current browser does not expose the Web Speech Recognition API (Chrome
                        and Edge desktop provide the strongest support). You can type or paste your
                        response below seamlessly.
                      </p>
                    )}

                    {voiceError && (
                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{voiceError}</span>
                      </div>
                    )}

                    {interimTranscript && (
                      <p className="text-xs text-cyan-300 italic bg-[#111827] px-3 py-2 rounded-lg border border-cyan-500/20">
                        Live transcript: {interimTranscript}
                      </p>
                    )}
                  </div>
                )}

                <form onSubmit={handleSubmitAnswer} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                        {session.interviewMode === 'Voice'
                          ? 'Your Transcript / Text Fallback'
                          : 'Your Interview Answer'}
                      </label>
                      <span className="text-[11px] text-slate-500">
                        {answerText.trim()
                          ? `${answerText.trim().split(/\s+/).length} words`
                          : '0 words'}
                      </span>
                    </div>

                    <textarea
                      rows={6}
                      value={answerText}
                      onChange={(e) => {
                        setAnswerText(e.target.value);
                        if (session.interviewMode === 'Voice') {
                          setTranscriptEdited(true);
                        }
                      }}
                      disabled={isSubmitting}
                      placeholder={
                        session.interviewMode === 'Voice'
                          ? 'Your spoken transcript will appear here. You can also edit or type your answer directly...'
                          : 'Structure your explanation clearly: cover core concepts, concrete examples, tradeoffs, or edge cases...'
                      }
                      className="w-full rounded-xl bg-[#0B1020] border border-[#1E293B] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm text-white placeholder-slate-500 p-4 outline-none transition-all resize-y"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500">
                      {isSubmitting
                        ? 'Evaluating answer against 5 rubric criteria & adapting next question...'
                        : 'Every answer is evaluated in real time before generating the next question.'}
                    </span>
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isSubmitting}
                      disabled={isCompleting}
                      leftIcon={<Send className="w-4 h-4" />}
                    >
                      {isSubmitting ? 'Evaluating...' : 'Submit Answer'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Insights Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          {/* Latest Evaluation Card */}
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                <span>Live Answer Evaluation</span>
                {latestEvaluation && (
                  <Badge variant="success">{latestEvaluation.overallScore}/100</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!latestEvaluation ? (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Submit your first answer to see real-time scoring across Technical Correctness,
                  Relevance, Conceptual Understanding, Problem Solving, and Communication Clarity.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    {CRITERION_LABELS.map(({ key, label }) => {
                      const score = latestEvaluation.criterionScores[key];
                      return (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-300">{label}</span>
                            <span className="font-mono font-bold text-white">{score}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#0B1020] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                score >= 75
                                  ? 'bg-emerald-500'
                                  : score >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {latestEvaluation.strengths.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        Strengths
                      </p>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {latestEvaluation.strengths.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {latestEvaluation.missingConcepts.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Missing Concepts
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {latestEvaluation.missingConcepts.map((c, idx) => (
                          <Badge key={idx} variant="warning" className="text-[10px]">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {latestEvaluation.improvementSuggestions.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                        How to Improve
                      </p>
                      <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4">
                        {latestEvaluation.improvementSuggestions.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Adaptive Difficulty Trail */}
          <Card className="bg-[#111827] border-[#1E293B]">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-slate-300">
                Adaptive Progression
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {session.adaptiveContext.difficultyHistory.map((step, idx) => (
                <div
                  key={`${step.turnNumber}-${idx}`}
                  className="p-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-[11px]"
                >
                  <div className="flex items-center justify-between font-semibold text-white">
                    <span>Turn {step.turnNumber}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {step.difficulty}
                    </Badge>
                  </div>
                  <p className="text-slate-400 mt-1">{step.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Resume Context */}
          {session.resumeProfile && (
            <Card className="bg-[#111827] border-[#1E293B]">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 text-slate-200">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  Active Resume Context
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-slate-400">{session.resumeProfile.fileName}</p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set([
                      ...session.resumeProfile.technologies,
                      ...session.resumeProfile.skills,
                    ])
                  )
                    .slice(0, 10)
                    .map((item) => (
                      <Badge key={item} variant="cyan" className="text-[10px]">
                        {item}
                      </Badge>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
