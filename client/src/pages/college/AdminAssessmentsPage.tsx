import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { collegeService } from '../../services/collegeService';
import { CollegeAssessment } from '../../types/assessment';
import {
  GraduationCap,
  PlusCircle,
  Copy,
  Users,
  Clock,
  ArrowRight,
} from 'lucide-react';

export const AdminAssessmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState<(CollegeAssessment & { submissionCount: number })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    collegeService
      .listAssessments()
      .then((data) => {
        setAssessments(data);
      })
      .catch((err) => {
        console.error('Failed to load assessments:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const copyLink = (testCode: string) => {
    const url = `${window.location.origin}/test/${testCode}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(testCode);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400 mb-2">
            <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Campus Testing Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">College Assessments</h1>
          <p className="text-slate-400 text-sm mt-1">
            Create AI or custom manual assessments, distribute shareable links, and monitor live student attempts.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<PlusCircle className="w-4 h-4" />}
          onClick={() => navigate('/college/create')}
        >
          Create Assessment
        </Button>
      </div>

      {/* Assessment Cards Grid */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 mt-3">Loading college assessments...</p>
        </div>
      ) : assessments.length === 0 ? (
        <Card className="bg-[#111827] border-[#1E293B] text-center p-12 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No College Assessments Created Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Launch your first assessment with AI generated questions, 12-13 edge test cases, or configure your own sections.
          </p>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<PlusCircle className="w-4 h-4" />}
            onClick={() => navigate('/college/create')}
          >
            Create Your First Assessment
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assessments.map((asm) => (
            <Card
              key={asm.id}
              className="bg-[#111827] border-[#1E293B] hover:border-indigo-500/50 transition-all flex flex-col justify-between"
            >
              <CardHeader className="space-y-3 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="cyan">{asm.testCode}</Badge>
                  <Badge variant={asm.creationMode === 'AI' ? 'primary' : 'outline'}>
                    {asm.creationMode === 'AI' ? 'AI / n8n' : 'Manual'}
                  </Badge>
                </div>

                <div>
                  <CardTitle className="text-base text-white line-clamp-1">{asm.title}</CardTitle>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{asm.description}</p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 pt-2 border-t border-[#1E293B]">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{asm.durationMinutes} Mins</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{asm.submissionCount} Submissions</span>
                  </div>
                </div>



                {/* Actions */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#1E293B]">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                    onClick={() => copyLink(asm.testCode)}
                  >
                    {copiedCode === asm.testCode ? 'Copied!' : 'Copy Link'}
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 text-xs"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    onClick={() => navigate(`/college/assessment/${asm.id}/results`)}
                  >
                    Results
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
