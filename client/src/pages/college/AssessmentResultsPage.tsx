import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { collegeService } from '../../services/collegeService';
import {
  CollegeAssessment,
  AssessmentSubmission,
} from '../../types/assessment';
import {
  Users,
  Trophy,
  ShieldAlert,
  Copy,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  Eye,
} from 'lucide-react';

export const AssessmentResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<CollegeAssessment | null>(null);
  const [submissions, setSubmissions] = useState<AssessmentSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<AssessmentSubmission | null>(null);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    collegeService
      .getAssessmentResults(id)
      .then((data) => {
        setAssessment(data.assessment);
        setSubmissions(data.submissions);
      })
      .catch((err) => {
        console.error('Failed to load assessment results:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const shareableUrl = assessment ? `${window.location.origin}/test/${assessment.testCode}` : '';

  const copyToClipboard = () => {
    if (shareableUrl) {
      navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading student assessment submissions...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-slate-400">Assessment not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/college/admin')}>
          Back to Admin Assessments
        </Button>
      </div>
    );
  }

  // Summary Metrics
  const totalStudents = submissions.length;
  const avgScore = totalStudents > 0 ? Math.round(submissions.reduce((acc, s) => acc + s.percentage, 0) / totalStudents) : 0;
  const highestScore = totalStudents > 0 ? Math.max(...submissions.map((s) => s.percentage)) : 0;
  const violationAutoSubmits = submissions.filter((s) => s.status === 'AUTO_SUBMITTED_VIOLATIONS').length;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Bar Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/college/admin')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Assessment List
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {assessment.title}
            </h1>
            <Badge variant="cyan">{assessment.testCode}</Badge>
          </div>
          <p className="text-xs text-slate-400">{assessment.description}</p>
        </div>

        {/* Share Link Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ExternalLink className="w-4 h-4" />}
            onClick={() => window.open(shareableUrl, '_blank')}
          >
            Open Test Link
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Copy className="w-4 h-4" />}
            onClick={copyToClipboard}
          >
            {copiedLink ? 'Copied Link!' : 'Copy Shareable Link'}
          </Button>
        </div>
      </div>

      {/* Share Link Banner */}
      <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">Shareable Candidate URL:</span>
          <code className="text-cyan-300 font-mono bg-[#0B1020] px-3 py-1 rounded border border-slate-800 text-xs">
            {shareableUrl}
          </code>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Candidates Appeared</p>
              <p className="text-2xl font-bold text-white">{totalStudents}</p>
              <p className="text-[11px] text-slate-500">From unique test link</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Average Performance</p>
              <p className="text-2xl font-bold text-cyan-400">{avgScore}%</p>
              <p className="text-[11px] text-slate-500">Cohort average score</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Trophy className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Highest Score</p>
              <p className="text-2xl font-bold text-emerald-400">{highestScore}%</p>
              <p className="text-[11px] text-slate-500">Top candidate</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1E293B]">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Proctoring Terminations</p>
              <p className="text-2xl font-bold text-rose-400">{violationAutoSubmits}</p>
              <p className="text-[11px] text-slate-500">&gt;3 switches auto-submitted</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Submissions Table */}
      <Card className="bg-[#111827] border-[#1E293B]">
        <CardHeader className="border-b border-[#1E293B] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base text-white">Student Submissions Directory</CardTitle>
              <CardDescription className="text-xs text-slate-400">
                Detailed results of every candidate who took this test via the link.
              </CardDescription>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {submissions.length} Total Submissions
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {submissions.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Users className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">No students have submitted this assessment yet.</p>
              <p className="text-xs text-slate-500">
                Share the link above with students to collect responses.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1020] text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-[#1E293B]">
                  <tr>
                    <th className="py-3.5 px-5">Candidate</th>
                    <th className="py-3.5 px-4">Score</th>
                    <th className="py-3.5 px-4">Coding Cases</th>
                    <th className="py-3.5 px-4">Aptitude & SQL</th>
                    <th className="py-3.5 px-4">Proctoring Integrity</th>
                    <th className="py-3.5 px-4">Time Spent</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B] text-slate-300">
                  {submissions.map((sub) => {
                    const isTerminated = sub.status === 'AUTO_SUBMITTED_VIOLATIONS';
                    return (
                      <tr key={sub.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5">
                          <p className="font-bold text-white text-sm">{sub.studentName}</p>
                          <p className="text-slate-400 text-[11px] font-mono">{sub.studentEmail}</p>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-white">{sub.percentage}%</span>
                            <Badge variant={sub.percentage >= assessment.passingPercentage ? 'cyan' : 'outline'}>
                              {sub.percentage >= assessment.passingPercentage ? 'PASSED' : 'BELOW BAR'}
                            </Badge>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {sub.totalScore} / {sub.totalMarks} marks
                          </span>
                        </td>

                        <td className="py-4 px-4 font-mono">
                          {sub.sectionScores?.coding ? (
                            <span className="text-cyan-300">
                              {sub.sectionScores.coding.passedCases || 0} / {sub.sectionScores.coding.totalCases || 13} passed
                            </span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>

                        <td className="py-4 px-4 font-mono text-[11px]">
                          <div>Apt: {sub.sectionScores?.aptitude?.score || 0} pts</div>
                          <div className="text-emerald-400">SQL: {sub.sectionScores?.sql?.score || 0} pts</div>
                        </td>

                        <td className="py-4 px-4">
                          {isTerminated ? (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-950/50 border border-rose-500/50 text-rose-400 text-[11px] font-bold">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              AUTO-SUBMITTED (3 Switches)
                            </div>
                          ) : sub.switchViolationsCount > 0 ? (
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[11px]">
                              {sub.switchViolationsCount} switch warning(s)
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-[11px]">
                              <CheckCircle2 className="w-3 h-3" /> Clean (0 switches)
                            </div>
                          )}
                        </td>

                        <td className="py-4 px-4 text-slate-400 font-mono text-[11px]">
                          {Math.round(sub.timeSpentSeconds / 60)} mins
                        </td>

                        <td className="py-4 px-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Eye className="w-3.5 h-3.5" />}
                            onClick={() => setSelectedSubmission(sub)}
                          >
                            Inspect
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inspect Candidate Submission Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#111827] border border-[#1E293B] shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#1E293B] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Submission: {selectedSubmission.studentName}
                </h3>
                <p className="text-xs text-slate-400">{selectedSubmission.studentEmail}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </Button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Proctoring Timeline Log */}
              {selectedSubmission.violationLogs && selectedSubmission.violationLogs.length > 0 && (
                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 space-y-2">
                  <h4 className="font-bold text-rose-400 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    Proctoring Incident Logs ({selectedSubmission.violationLogs.length})
                  </h4>
                  <div className="space-y-1 font-mono text-[11px]">
                    {selectedSubmission.violationLogs.map((log, lIdx) => (
                      <div key={lIdx} className="text-slate-300">
                        [{new Date(log.timestamp).toLocaleTimeString()}] Violation #{log.violationNumber}: {log.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submitted Answers & Code */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white">Submitted Answers & Executions</h4>
                {Object.entries(selectedSubmission.answers || {}).map(([qId, ans]: [string, any], aIdx) => {
                  const matchedQuestion = assessment.questions.find((q) => q.id === qId);

                  return (
                    <div key={qId} className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">
                          Question {aIdx + 1}: {matchedQuestion?.title || qId}
                        </span>
                        <Badge variant="outline">Awarded: {ans.scoreAwarded ?? 0} Marks</Badge>
                      </div>

                      {ans.moduleType === 'coding' && (
                        <div>
                          <p className="text-[11px] text-slate-400 mb-1">Submitted Code:</p>
                          <pre className="p-3 rounded bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-xs overflow-x-auto">
                            {ans.code}
                          </pre>
                        </div>
                      )}

                      {ans.moduleType === 'aptitude' && (
                        <div className="text-xs space-y-1">
                          <p>Selected Choice: <strong className="text-cyan-400">{ans.selectedOption || 'None'}</strong></p>
                          <p>Correct Choice: <strong className="text-emerald-400">{ans.correctOption}</strong></p>
                        </div>
                      )}

                      {ans.moduleType === 'sql' && (
                        <div>
                          <p className="text-[11px] text-slate-400 mb-1">Submitted Query:</p>
                          <pre className="p-3 rounded bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-xs overflow-x-auto">
                            {ans.sqlQuery}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
