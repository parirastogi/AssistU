import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { collegeService } from '../../services/collegeService';
import {
  AssessmentModuleType,
  Question,
  TestCase,
} from '../../types/assessment';
import {
  Wand2,
  Sliders,
  CheckCircle2,
  Copy,
  ExternalLink,
  Code2,
  BookOpen,
  Database,
  Clock,
  Zap,
  Plus,
  Trash2,
  ArrowRight,
  Layers,
  Settings,
} from 'lucide-react';

export const CreateAssessmentPage: React.FC = () => {
  const navigate = useNavigate();

  // Active Creation Tab: 'manual' (default) or 'ai'
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('manual');

  // Common Assessment Metadata
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [passingPercentage, setPassingPercentage] = useState<number>(60);

  // Selected Modules checkboxes
  const [selectedModules, setSelectedModules] = useState<AssessmentModuleType[]>([
    'coding',
    'aptitude',
    'sql',
  ]);

  // AI / n8n Workflow Feature Configuration (Placeholder / Upcoming)
  const [n8nWebhookUrl, setN8nWebhookUrl] = useState('');
  const [aiTopics, setAiTopics] = useState('Data Structures, Algorithms, SQL Joins, Quantitative Aptitude');
  const [referenceQuestion, setReferenceQuestion] = useState('');
  // Admin Starter Code active language tab per question
  const [starterLangTab, setStarterLangTab] = useState<Record<string, 'javascript' | 'python' | 'cpp' | 'java'>>({});

  // Questions List (Empty by default — filled manually by Admin who creates the test)
  const [questions, setQuestions] = useState<Question[]>([]);

  // Loading & Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTestCode, setCreatedTestCode] = useState<string | null>(null);
  const [createdTestId, setCreatedTestId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Toggle Module Checkbox
  const toggleModule = (module: AssessmentModuleType) => {
    if (selectedModules.includes(module)) {
      if (selectedModules.length > 1) {
        setSelectedModules(selectedModules.filter((m) => m !== module));
      }
    } else {
      setSelectedModules([...selectedModules, module]);
    }
  };

  // Add a blank question for a section
  const handleAddQuestion = (type: AssessmentModuleType) => {
    const newQ: Question = {
      id: `q-${type}-${Date.now()}`,
      moduleType: type,
      title: '',
      description: '',
      difficulty: 'Medium',
      marks: type === 'coding' ? 50 : 25,
      orderIndex: questions.length + 1,
      codingData: type === 'coding' ? {
        functionName: 'solve',
        starterCode: {
          javascript: `/**\n * @param {any}\n * @return {any}\n */\nfunction solve(input) {\n  // Write your solution function here (LeetCode style)\n  \n}`,
          python: `class Solution:\n    def solve(self, input):\n        # Write your solution method here (LeetCode style)\n        pass\n`,
          cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    // Write your solution method here (LeetCode style)\n};\n`,
          java: `import java.util.*;\n\nclass Solution {\n    // Write your solution method here (LeetCode style)\n}\n`,
        },
        testCases: [
          { id: `tc-${Date.now()}-1`, input: '', expectedOutput: '', isHidden: false, explanation: 'Sample test case 1' },
        ],
      } : undefined,
      aptitudeData: type === 'aptitude' ? {
        options: [
          { id: 'A', text: '' },
          { id: 'B', text: '' },
          { id: 'C', text: '' },
          { id: 'D', text: '' },
        ],
        correctOption: 'A',
        explanation: '',
      } : undefined,
      sqlData: type === 'sql' ? {
        schemaSql: '',
        initialQuery: '',
        expectedQuery: '',
      } : undefined,
    };

    setQuestions([...questions, newQ]);
  };

  // Add 12 edge testcases to a specific coding question for admin to fill in
  const handleAdd12EdgeCases = (qIndex: number) => {
    const default12: TestCase[] = Array.from({ length: 12 }, (_, i) => ({
      id: `tc-${Date.now()}-${i + 1}`,
      input: '',
      expectedOutput: '',
      isHidden: i >= 3,
      explanation: i < 3 ? `Sample case ${i + 1}` : `Hidden edge case ${i + 1}`,
    }));

    setQuestions((prev) => {
      const updated = [...prev];
      if (updated[qIndex] && updated[qIndex].codingData) {
        updated[qIndex] = {
          ...updated[qIndex],
          codingData: {
            ...updated[qIndex].codingData!,
            testCases: default12,
          },
        };
      }
      return updated;
    });
  };

  // Add a single test case to a coding question
  const handleAddSingleTestCase = (qIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      if (updated[qIndex] && updated[qIndex].codingData) {
        const currentCases = updated[qIndex].codingData!.testCases || [];
        const newCase: TestCase = {
          id: `tc-${Date.now()}-${currentCases.length + 1}`,
          input: '',
          expectedOutput: '',
          isHidden: currentCases.length >= 2,
          explanation: `Test case ${currentCases.length + 1}`,
        };
        updated[qIndex] = {
          ...updated[qIndex],
          codingData: {
            ...updated[qIndex].codingData!,
            testCases: [...currentCases, newCase],
          },
        };
      }
      return updated;
    });
  };

  // Update a test case
  const handleUpdateTestCase = (
    qIndex: number,
    tcIndex: number,
    field: keyof TestCase,
    value: any
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      if (updated[qIndex]?.codingData?.testCases?.[tcIndex]) {
        const cases = [...updated[qIndex].codingData!.testCases];
        cases[tcIndex] = { ...cases[tcIndex], [field]: value };
        updated[qIndex] = {
          ...updated[qIndex],
          codingData: { ...updated[qIndex].codingData!, testCases: cases },
        };
      }
      return updated;
    });
  };

  // Delete a test case
  const handleDeleteTestCase = (qIndex: number, tcIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      if (updated[qIndex]?.codingData?.testCases) {
        const cases = updated[qIndex].codingData!.testCases.filter((_, idx) => idx !== tcIndex);
        updated[qIndex] = {
          ...updated[qIndex],
          codingData: { ...updated[qIndex].codingData!, testCases: cases },
        };
      }
      return updated;
    });
  };

  // Populate sample questions for quick testing
  const handleLoadSampleQuestions = (): Question[] => {
    const sampleQuestions: Question[] = [
      {
        id: `q-coding-${Date.now()}-1`,
        moduleType: 'coding',
        title: 'Reverse Words in a String',
        description: 'Given an input string s, reverse the order of the words. A word is defined as a sequence of non-space characters.',
        difficulty: 'Medium',
        marks: 50,
        orderIndex: 1,
        codingData: {
          functionName: 'solve',
          starterCode: {
            javascript: `/**\n * @param {string} input\n * @return {string}\n */\nfunction solve(input) {\n  return input.trim().split(/\\s+/).reverse().join(' ');\n}`,
            python: `class Solution:\n    def solve(self, input: str) -> str:\n        return " ".join(input.strip().split()[::-1])\n`,
            cpp: `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    string solve(string input) {\n        return input;\n    }\n};\n`,
            java: `import java.util.*;\n\nclass Solution {\n    public String solve(String input) {\n        return input;\n    }\n}\n`,
          },
          testCases: [
            {
              id: `tc-${Date.now()}-1`,
              input: 'the sky is blue',
              expectedOutput: 'blue is sky the',
              isHidden: false,
              explanation: 'Standard word reversal',
            },
            {
              id: `tc-${Date.now()}-2`,
              input: '  hello world  ',
              expectedOutput: 'world hello',
              isHidden: false,
              explanation: 'Trim leading and trailing whitespace',
            },
            {
              id: `tc-${Date.now()}-3`,
              input: 'a good   example',
              expectedOutput: 'example good a',
              isHidden: true,
              explanation: 'Multiple spaces compressed',
            },
          ],
        },
      },
      {
        id: `q-aptitude-${Date.now()}-2`,
        moduleType: 'aptitude',
        title: 'Speed, Time and Distance Problem',
        description: 'A train traveling at 60 km/h crosses a 200m long platform in 24 seconds. What is the length of the train?',
        difficulty: 'Medium',
        marks: 25,
        orderIndex: 2,
        aptitudeData: {
          options: [
            { id: 'A', text: '200 meters' },
            { id: 'B', text: '250 meters' },
            { id: 'C', text: '300 meters' },
            { id: 'D', text: '150 meters' },
          ],
          correctOption: 'A',
          explanation: 'Speed = 60 * 5/18 = 50/3 m/s. Distance = (50/3)*24 = 400m. Train length = 400 - 200 = 200 meters.',
        },
      },
      {
        id: `q-sql-${Date.now()}-3`,
        moduleType: 'sql',
        title: 'Find Second Highest Salary',
        description: 'Write a SQL query to report the second highest salary from the Employee table. If there is no second highest salary, return NULL.',
        difficulty: 'Medium',
        marks: 25,
        orderIndex: 3,
        sqlData: {
          schemaSql: 'CREATE TABLE Employee (id INT, salary INT);\nINSERT INTO Employee VALUES (1, 100), (2, 200), (3, 300);',
          initialQuery: 'SELECT ',
          expectedQuery: 'SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
        },
      },
    ];

    setQuestions(sampleQuestions);
    if (!title.trim()) {
      setTitle('Campus Technical Assessment - SDE Track');
    }
    if (!description.trim()) {
      setDescription('Standard campus technical evaluation with Coding, Aptitude, and SQL questions.');
    }
    return sampleQuestions;
  };

  // Final Assessment Creation
  const handleCreateAssessment = async () => {
    if (activeTab === 'ai') {
      alert('AI assessment generation with n8n is in configuration mode. Please switch to "Generate Assessment Yourself" to create and publish with custom questions and testcases.');
      return;
    }

    let activeQuestions = questions.filter((q) => selectedModules.includes(q.moduleType));
    let finalTitle = title.trim();

    if (activeQuestions.length === 0) {
      const confirmSample = window.confirm(
        'No questions have been configured yet. Would you like to automatically load pre-configured sample questions (Coding with test cases, Aptitude MCQ, SQL) and create the assessment?'
      );
      if (confirmSample) {
        activeQuestions = handleLoadSampleQuestions();
        if (!finalTitle) {
          finalTitle = 'Campus Technical Assessment - SDE Track';
        }
      } else {
        return;
      }
    }

    if (!finalTitle) {
      alert('Please enter an assessment title.');
      return;
    }

    setIsSubmitting(true);
    try {
      const assessment = await collegeService.createAssessment({
        title: finalTitle,
        description: description || 'Technical Assessment',
        durationMinutes,
        passingPercentage,
        creationMode: 'MANUAL',
        includedModules: selectedModules,
        questions: activeQuestions,
        maxSwitches: 3,
        requireFullscreen: false,
      });

      setCreatedTestCode(assessment.testCode);
      setCreatedTestId(assessment.id);
    } catch (err: any) {
      alert(`Failed to create assessment: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const shareableUrl = createdTestCode ? `${window.location.origin}/test/${createdTestCode}` : '';

  const copyToClipboard = () => {
    if (shareableUrl) {
      navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400 mb-2">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>College Assessment Admin</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Create Assessment</h1>
          <p className="text-slate-400 text-sm mt-1">
            Build custom assessments with your own questions, starter code, and test cases, then generate a shareable test link.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleLoadSampleQuestions}
          >
            ⚡ Load Sample Questions
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/college/admin')}
          >
            Manage Assessments
          </Button>
          {activeTab === 'manual' ? (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Zap className="w-4 h-4" />}
              isLoading={isSubmitting}
              onClick={handleCreateAssessment}
            >
              Create & Generate Link
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Sliders className="w-4 h-4" />}
              onClick={() => setActiveTab('manual')}
            >
              Switch to Manual Builder
            </Button>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* TAB 1: Generate Yourself (Working & Active) */}
        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          className={`flex items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
            activeTab === 'manual'
              ? 'bg-[#151D33] border-cyan-500 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500'
              : 'bg-[#111827] border-[#1E293B] hover:border-slate-700 opacity-80'
          }`}
        >
          <div className={`p-3 rounded-xl ${activeTab === 'manual' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">Generate Assessment Yourself</h3>
              <Badge variant="cyan">Active & Ready</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Provide your own questions, coding starter templates, test cases (with edge bounds), and generate a direct test link.
            </p>
          </div>
        </button>

        {/* TAB 2: Generate from AI (n8n Workflow Placeholder) */}
        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={`flex items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
            activeTab === 'ai'
              ? 'bg-[#151D33] border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500'
              : 'bg-[#111827] border-[#1E293B] hover:border-slate-700 opacity-80'
          }`}
        >
          <div className={`p-3 rounded-xl ${activeTab === 'ai' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
            <Wand2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">Generate Assessment from AI</h3>
              <Badge variant="outline">n8n Workflow Integration</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Connect your custom n8n model or webhook to automatically generate questions with 12–13 testcases when your workflow is completed.
            </p>
          </div>
        </button>
      </div>

      {/* Assessment Core Settings Card */}
      <Card className="bg-[#111827] border-[#1E293B]">
        <CardHeader className="pb-4 border-b border-[#1E293B]">
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            General Test Configuration & Included Sections
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Configure assessment title, duration, passing percentage, and which sections to include.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Assessment Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. SDE-1 Campus Technical Test"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description / Instructions</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief guidelines displayed to students."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section Selection Checkboxes: Coding, Aptitude, SQL */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Select Test Sections (Checkboxes):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedModules.includes('coding')
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-white'
                    : 'bg-[#0B1020] border-[#1E293B] text-slate-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedModules.includes('coding')}
                  onChange={() => toggleModule('coding')}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-0 bg-[#0B1020] border-slate-700"
                />
                <Code2 className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Coding Section</p>
                  <p className="text-[11px] text-slate-400">Algorithms & Test Cases IDE</p>
                </div>
              </label>

              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedModules.includes('aptitude')
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-white'
                    : 'bg-[#0B1020] border-[#1E293B] text-slate-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedModules.includes('aptitude')}
                  onChange={() => toggleModule('aptitude')}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-0 bg-[#0B1020] border-slate-700"
                />
                <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Aptitude & Logic</p>
                  <p className="text-[11px] text-slate-400">MCQs & Reasoning</p>
                </div>
              </label>

              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedModules.includes('sql')
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-white'
                    : 'bg-[#0B1020] border-[#1E293B] text-slate-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedModules.includes('sql')}
                  onChange={() => toggleModule('sql')}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-0 bg-[#0B1020] border-slate-700"
                />
                <Database className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold">SQL & Database</p>
                  <p className="text-[11px] text-slate-400">Queries & Schema Evaluation</p>
                </div>
              </label>
            </div>
          </div>

          {/* Time & Passing Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#1E293B]">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Duration (Minutes)
              </label>
              <input
                type="number"
                min="5"
                max="240"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Passing Score (%)
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={passingPercentage}
                onChange={(e) => setPassingPercentage(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* TAB 1 CONTENT: MANUAL QUESTION AUTHORING */}
      {activeTab === 'manual' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] p-4 rounded-xl border border-[#1E293B]">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Assessment Questions ({questions.filter((q) => selectedModules.includes(q.moduleType)).length})
              </h3>
              <p className="text-xs text-slate-400">
                Add, edit, or remove questions and customize the testcases for your students.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedModules.includes('coding') && (
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => handleAddQuestion('coding')}
                >
                  + Add Coding
                </Button>
              )}
              {selectedModules.includes('aptitude') && (
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => handleAddQuestion('aptitude')}
                >
                  + Add Aptitude
                </Button>
              )}
              {selectedModules.includes('sql') && (
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => handleAddQuestion('sql')}
                >
                  + Add SQL
                </Button>
              )}
            </div>
          </div>

          {/* List of Questions with In-Place Editable Forms */}
          <div className="space-y-6">
            {questions.filter((q) => selectedModules.includes(q.moduleType)).length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#111827] border-2 border-dashed border-[#1E293B] text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
                  <Plus className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white">No Questions in Assessment Yet</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Add your custom questions for this test. You can configure problem statements, starter codes (LeetCode style), and test cases manually.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleLoadSampleQuestions}
                  >
                    ⚡ Load Ready Sample Questions
                  </Button>
                  {selectedModules.includes('coding') && (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Plus className="w-4 h-4" />}
                      onClick={() => handleAddQuestion('coding')}
                    >
                      + Add Coding Problem
                    </Button>
                  )}
                  {selectedModules.includes('aptitude') && (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Plus className="w-4 h-4" />}
                      onClick={() => handleAddQuestion('aptitude')}
                    >
                      + Add Aptitude MCQ
                    </Button>
                  )}
                  {selectedModules.includes('sql') && (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Plus className="w-4 h-4" />}
                      onClick={() => handleAddQuestion('sql')}
                    >
                      + Add SQL Question
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              questions
                .filter((q) => selectedModules.includes(q.moduleType))
                .map((q, qIdx) => {
                  const actualIndex = questions.findIndex((item) => item.id === q.id);

                  return (
                    <Card key={q.id} className="bg-[#111827] border-[#1E293B] shadow-md">
                      <CardHeader className="pb-3 border-b border-[#1E293B]">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                              {qIdx + 1}
                            </span>
                            <Badge variant={q.moduleType === 'coding' ? 'cyan' : q.moduleType === 'aptitude' ? 'primary' : 'default'}>
                              {q.moduleType.toUpperCase()}
                            </Badge>
                            <span className="text-xs text-slate-400 font-semibold">Question Configuration</span>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-rose-400 hover:text-rose-300"
                            onClick={() => setQuestions(questions.filter((item) => item.id !== q.id))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>

                    <CardContent className="pt-5 space-y-4">
                      {/* Title & Description */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                            Question Title
                          </label>
                          <input
                            type="text"
                            value={q.title}
                            placeholder="e.g. Reverse Linked List, Maximum Subarray Sum"
                            onChange={(e) => {
                              const updated = [...questions];
                              updated[actualIndex].title = e.target.value;
                              setQuestions(updated);
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-xs focus:border-indigo-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                            Marks Awarded
                          </label>
                          <input
                            type="number"
                            min="5"
                            value={q.marks}
                            onChange={(e) => {
                              const updated = [...questions];
                              updated[actualIndex].marks = Number(e.target.value);
                              setQuestions(updated);
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-xs focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          Problem Statement / Description
                        </label>
                        <textarea
                          rows={3}
                          value={q.description}
                          placeholder="Enter problem statement, constraints, and instructions for candidates..."
                          onChange={(e) => {
                            const updated = [...questions];
                            updated[actualIndex].description = e.target.value;
                            setQuestions(updated);
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-[#0B1020] border border-[#1E293B] text-slate-300 text-xs focus:border-indigo-500 focus:outline-none leading-relaxed"
                        />
                      </div>

                      {/* CODING QUESTION: Function Name, Starter Code & Testcases */}
                      {q.moduleType === 'coding' && q.codingData && (
                        <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                    Solution Function / Method Name
                                  </label>
                                  <input
                                    type="text"
                                    value={q.codingData.functionName}
                                    placeholder="e.g. solve, solution, findMax"
                                    onChange={(e) => {
                                      const updated = [...questions];
                                      updated[actualIndex].codingData!.functionName = e.target.value;
                                      setQuestions(updated);
                                    }}
                                    className="w-full sm:w-64 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono text-xs focus:outline-none"
                                  />
                                </div>
                                <div className="text-[11px] px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 self-start sm:self-end">
                                  ⚡ LeetCode Function Mode: Candidates only implement this specific function/method.
                                </div>
                              </div>

                              {/* Language Tabs for Starter Templates */}
                              <div className="space-y-2 pt-1">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[11px] font-semibold text-slate-400">
                                    Language Starter Templates (LeetCode Style):
                                  </label>
                                  <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                                    {(['javascript', 'python', 'cpp', 'java'] as const).map((lang) => {
                                      const activeLang = starterLangTab[q.id] || 'javascript';
                                      return (
                                        <button
                                          key={lang}
                                          type="button"
                                          onClick={() => setStarterLangTab({ ...starterLangTab, [q.id]: lang })}
                                          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                                            activeLang === lang
                                              ? 'bg-indigo-600 text-white shadow'
                                              : 'text-slate-400 hover:text-white'
                                          }`}
                                        >
                                          {lang === 'javascript' ? 'JavaScript' : lang === 'python' ? 'Python 3' : lang === 'cpp' ? 'C++' : 'Java'}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {(() => {
                                  const activeLang = starterLangTab[q.id] || 'javascript';
                                  const currentCode = q.codingData.starterCode[activeLang] || '';
                                  return (
                                    <textarea
                                      rows={5}
                                      value={currentCode}
                                      onChange={(e) => {
                                        const updated = [...questions];
                                        updated[actualIndex].codingData!.starterCode[activeLang] = e.target.value;
                                        setQuestions(updated);
                                      }}
                                      placeholder={`Write LeetCode starter code for ${activeLang}...`}
                                      className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-mono text-xs focus:outline-none leading-relaxed"
                                    />
                                  );
                                })()}
                              </div>
                            </div>
                          </div>

                          {/* Test Cases Table */}
                          <div className="space-y-3 pt-2 border-t border-slate-800">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                  <Code2 className="w-4 h-4 text-cyan-400" />
                                  Test Cases ({q.codingData.testCases.length})
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  Specify function inputs (comma separated) and expected outputs.
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="text-[11px] h-7"
                                  onClick={() => handleAddSingleTestCase(actualIndex)}
                                >
                                  + Add Test Case
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="text-[11px] h-7 text-cyan-400 border-cyan-500/30"
                                  onClick={() => handleAdd12EdgeCases(actualIndex)}
                                >
                                  ⚡ Auto-Fill 12 Edge Cases
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                              {q.codingData.testCases.map((tc, tcIdx) => (
                                <div
                                  key={tc.id || tcIdx}
                                  className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center gap-2 text-xs font-mono"
                                >
                                  <span className="text-[10px] font-bold text-slate-500 w-14 shrink-0">
                                    Case {tcIdx + 1}
                                  </span>

                                  <input
                                    type="text"
                                    value={tc.input}
                                    placeholder="Input (e.g. 5 or [1, 2, 3])"
                                    onChange={(e) => handleUpdateTestCase(actualIndex, tcIdx, 'input', e.target.value)}
                                    className="flex-1 px-2.5 py-1.5 rounded bg-[#0B1020] border border-slate-700 text-cyan-300 text-[11px] focus:outline-none"
                                  />

                                  <input
                                    type="text"
                                    value={tc.expectedOutput}
                                    placeholder="Expected Output (e.g. 15 or true)"
                                    onChange={(e) => handleUpdateTestCase(actualIndex, tcIdx, 'expectedOutput', e.target.value)}
                                    className="flex-1 px-2.5 py-1.5 rounded bg-[#0B1020] border border-slate-700 text-emerald-300 text-[11px] focus:outline-none"
                                  />

                                  <label className="flex items-center gap-1.5 text-[11px] text-slate-400 shrink-0 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={tc.isHidden}
                                      onChange={(e) => handleUpdateTestCase(actualIndex, tcIdx, 'isHidden', e.target.checked)}
                                      className="w-3.5 h-3.5 rounded text-indigo-600 bg-[#0B1020] border-slate-700"
                                    />
                                    <span>Hidden</span>
                                  </label>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTestCase(actualIndex, tcIdx)}
                                    className="text-slate-500 hover:text-rose-400 p-1 shrink-0"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* APTITUDE QUESTION: Options & Correct Choice */}
                      {q.moduleType === 'aptitude' && q.aptitudeData && (
                        <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
                          <label className="block text-[11px] font-semibold text-slate-400">
                            Multiple Choice Options (A, B, C, D)
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {q.aptitudeData.options.map((opt, oIdx) => (
                              <div key={opt.id} className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                                  {opt.id}
                                </span>
                                <input
                                  type="text"
                                  value={opt.text}
                                  onChange={(e) => {
                                    const updated = [...questions];
                                    updated[actualIndex].aptitudeData!.options[oIdx].text = e.target.value;
                                    setQuestions(updated);
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                                Correct Answer Choice
                              </label>
                              <select
                                value={q.aptitudeData.correctOption}
                                onChange={(e) => {
                                  const updated = [...questions];
                                  updated[actualIndex].aptitudeData!.correctOption = e.target.value;
                                  setQuestions(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-emerald-400 font-bold focus:outline-none"
                              >
                                <option value="A">Option A</option>
                                <option value="B">Option B</option>
                                <option value="C">Option C</option>
                                <option value="D">Option D</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                                Explanation for Students
                              </label>
                              <input
                                type="text"
                                value={q.aptitudeData.explanation}
                                onChange={(e) => {
                                  const updated = [...questions];
                                  updated[actualIndex].aptitudeData!.explanation = e.target.value;
                                  setQuestions(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SQL QUESTION: Schema & Expected Query */}
                      {q.moduleType === 'sql' && q.sqlData && (
                        <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Schema Setup SQL
                            </label>
                            <textarea
                              rows={2}
                              value={q.sqlData.schemaSql}
                              onChange={(e) => {
                                const updated = [...questions];
                                updated[actualIndex].sqlData!.schemaSql = e.target.value;
                                setQuestions(updated);
                              }}
                              className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-cyan-300 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                              Expected SQL Solution Query
                            </label>
                            <textarea
                              rows={2}
                              value={q.sqlData.expectedQuery}
                              onChange={(e) => {
                                const updated = [...questions];
                                updated[actualIndex].sqlData!.expectedQuery = e.target.value;
                                setQuestions(updated);
                              }}
                              className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-emerald-300 focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2 CONTENT: AI & n8n WORKFLOW FEATURE PLACEHOLDER */}
      {activeTab === 'ai' && (
        <Card className="bg-[#111827] border-indigo-500/30">
          <CardHeader className="border-b border-[#1E293B] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-base text-white">n8n Workflow Integration (AI Assessment Generator)</CardTitle>
                  <CardDescription className="text-xs text-slate-400">
                    Connect your custom n8n AI workflow when ready.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="primary">Workflow Integration</Badge>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-indigo-300 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-cyan-400" />
                Under Development: n8n Workflow AI Engine
              </p>
              <p className="text-slate-400 leading-relaxed">
                This feature connects directly to your custom n8n workflow. Once your n8n workflow pipeline is completed, questions and testcases will be synthesized dynamically from this endpoint without hardcoded mocks.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Target Assessment Topics (Prompt Input)
                </label>
                <input
                  type="text"
                  value={aiTopics}
                  onChange={(e) => setAiTopics(e.target.value)}
                  placeholder="e.g. Dynamic Programming, Trees, Binary Search, SQL Aggregates"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Reference Question / Custom Prompt (Optional)
                </label>
                <textarea
                  rows={2}
                  value={referenceQuestion}
                  onChange={(e) => setReferenceQuestion(e.target.value)}
                  placeholder="Enter a reference placement question to base the n8n model on..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  n8n Webhook URL (Endpoint)
                </label>
                <input
                  type="text"
                  value={n8nWebhookUrl}
                  onChange={(e) => setN8nWebhookUrl(e.target.value)}
                  placeholder="https://n8n.your-domain.com/webhook/generate-assessment"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-cyan-300 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Paste your active n8n webhook URL here when your workflow is set up.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#1E293B]">
              <span className="text-xs text-slate-500">
                To create and share tests right now, switch to <strong>"Generate Assessment Yourself"</strong>.
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab('manual')}
              >
                Switch to Manual Builder
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Shareable Link Modal / Dialog */}
      {createdTestCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl p-6 sm:p-8 rounded-2xl bg-[#111827] border border-indigo-500/50 shadow-2xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Assessment Created Successfully!</h3>
                <p className="text-xs text-slate-400">Students can access and take this test using the unique link below.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E293B] space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Unique Test Code:</span>
                <span className="font-mono font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30">
                  {createdTestCode}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Shareable Student Link:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareableUrl}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-mono text-xs focus:outline-none"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Copy className="w-4 h-4" />}
                    onClick={copyToClipboard}
                  >
                    {copiedLink ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                leftIcon={<ExternalLink className="w-4 h-4" />}
                onClick={() => window.open(shareableUrl, '_blank')}
              >
                Test Assessment (Student View)
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="w-full sm:w-auto"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate(`/college/assessment/${createdTestId}/results`)}
              >
                View Results Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
