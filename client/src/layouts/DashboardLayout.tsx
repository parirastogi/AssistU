import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ComingSoonModal } from '../components/feedback/ComingSoonModal';
import {
  LayoutDashboard,
  Brain,
  Code2,
  RotateCcw,
  Bot,
  Network,
  Database,
  Terminal,
  BarChart3,
  LogOut,
  User,
  Search,
  Bell,
  GraduationCap,
  PlusCircle,
  FolderKanban,
  FileSpreadsheet,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modalFeature, setModalFeature] = useState<{ isOpen: boolean; title: string; desc?: string }>({
    isOpen: false,
    title: '',
  });

  const [isTestCodeModalOpen, setIsTestCodeModalOpen] = useState(false);
  const [testCodeInput, setTestCodeInput] = useState('');

  const handleLaunchTestCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testCodeInput.trim()) return;
    let code = testCodeInput.trim();
    if (code.includes('/test/')) {
      code = code.split('/test/')[1];
    }
    code = code.replace(/[^a-zA-Z0-9-]/g, '');
    setIsTestCodeModalOpen(false);
    setTestCodeInput('');
    navigate(`/test/${code}`);
  };

  const handleOpenComingSoon = (title: string, desc?: string) => {
    setModalFeature({
      isOpen: true,
      title,
      desc,
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex flex-col antialiased">
      {/* Top Header */}
      <header className="h-16 border-b border-[#1E293B] bg-[#0F172A]/90 backdrop-blur-md sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-white/95 p-0.5 flex items-center justify-center shadow-md shadow-indigo-500/10 group-hover:scale-105 transition-transform overflow-hidden border border-slate-700/60 shrink-0">
              <img src="/logo.png" alt="AssistU Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
                AssistU
              </span>
              <span className="text-[10px] text-indigo-400 -mt-1 font-semibold tracking-wider uppercase">
                Phase 1 Active
              </span>
            </div>
          </Link>
        </div>

        {/* Global Search Placeholder */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              readOnly
              onClick={() => handleOpenComingSoon('Global Search', 'Quick search for assessments, questions, and topics will be unlocked in Phase 2.')}
              placeholder="Search assessments, topics, or interviews... (Ctrl+K)"
              className="w-full bg-[#111827] border border-[#1E293B] rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-300 placeholder-slate-500 cursor-pointer hover:border-slate-700 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* User and Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Notifications Placeholder */}
          <button
            onClick={() => handleOpenComingSoon('Notifications', 'Real-time assessment results, invitations, and alerts will appear here in Phase 2.')}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors relative"
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-cyan-400 absolute top-1.5 right-1.5 ring-2 ring-[#0B1020]" />
          </button>

          {/* User Profile Pill */}
          <Link
            to="/profile"
            className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-[#111827] border border-[#1E293B] hover:border-indigo-500/50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
              {userInitial}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-200 leading-tight">
                {user?.name || 'Candidate'}
              </span>
              <span className="text-[10px] text-cyan-400 font-medium">
                {isAdmin ? 'College Admin' : 'Student'}
              </span>
            </div>
          </Link>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (Desktop + Mobile Drawer) */}
        <aside
          className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-[#0D1326] border-r border-[#1E293B] flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${
            isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          }`}
        >
          <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            {/* Core Nav */}
            <div className="space-y-1">
              <Link
                to="/dashboard"
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/dashboard'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/profile"
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>My Profile</span>
              </Link>
            </div>

            {/* College Assessment Section */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-3 mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                  College Assessment
                </span>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-300 font-semibold px-1.5 py-0.5 rounded border border-indigo-500/20">
                  Campus
                </span>
              </div>

              {/* Student Action: Enter Test Link / Code */}
              <button
                onClick={() => {
                  setIsSidebarOpen(false);
                  setIsTestCodeModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Enter Test Link / Code</span>
              </button>

              {/* Admin / Instructor Portal Subsection */}
              <div className="pt-1.5 pl-2 border-l border-slate-800 ml-3 space-y-1">
                <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  Admin & Instructor Tools
                </div>

                <Link
                  to="/college/create"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left ${
                    location.pathname === '/college/create'
                      ? 'bg-indigo-600/30 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Create Assessment</span>
                </Link>

                <Link
                  to="/college/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left ${
                    location.pathname === '/college/admin'
                      ? 'bg-indigo-600/30 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <FolderKanban className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Manage Assessments</span>
                </Link>

                <Link
                  to="/college/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>View Results</span>
                </Link>
              </div>
            </div>

            {/* Assessment Tracks */}
            <div>
              <span className="block px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Assessments
              </span>
              <div className="space-y-1">
                <button
                  onClick={() => handleOpenComingSoon('Role-Based Assessment', 'Configure role, target company, and difficulty. Modules evaluate coding, DBMS, and system design.')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <Brain className="w-4 h-4 text-indigo-400" />
                  <span>Role-Based Assessment</span>
                </button>

                <Link
                  to="/practice"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    location.pathname.startsWith('/practice')
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    <span>Coding Practice</span>
                  </div>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-bold px-1.5 py-0.5 rounded">
                    42 FAANG
                  </span>
                </Link>

                <button
                  onClick={() => handleOpenComingSoon('Revision Assessment', 'Personalized assessments dynamically targeted to your historical weak concepts and edge cases.')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>Revision Assessment</span>
                </button>
              </div>
            </div>

            {/* AI Interview */}
            <div>
              <span className="block px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                AI Interview
              </span>
              <div className="space-y-1">
                <Link
                  to="/mock-interview"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    location.pathname.startsWith('/mock-interview')
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Bot className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Mock Interview</span>
                  </div>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                    Active
                  </span>
                </Link>
              </div>
            </div>

            {/* Technical Tests */}
            <div>
              <span className="block px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Technical Tests
              </span>
              <div className="space-y-1">
                <button
                  onClick={() => handleOpenComingSoon('System Design Assessment', 'Architecture scenarios, scalability tradeoffs, and high-level component design.')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <Network className="w-4 h-4 text-purple-400" />
                  <span>System Design</span>
                </button>

                <button
                  onClick={() => handleOpenComingSoon('DBMS Assessment', 'Query execution, indexing strategies, normalization, and ACID transaction reasoning.')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <Database className="w-4 h-4 text-sky-400" />
                  <span>DBMS</span>
                </button>

                <Link
                  to="/dsa"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    location.pathname.startsWith('/dsa')
                      ? 'bg-pink-500/10 text-pink-300 border border-pink-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Terminal className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>DSA Prompting Round</span>
                  </div>
                  <span className="text-[9px] bg-pink-500/20 text-pink-300 font-bold px-1.5 py-0.5 rounded border border-pink-500/30">
                    Active
                  </span>
                </Link>
              </div>
            </div>

            {/* Performance */}
            <div>
              <span className="block px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Analytics
              </span>
              <div className="space-y-1">
                <button
                  onClick={() => handleOpenComingSoon('Performance Analytics', 'Unified candidate skill profile, performance trends, and concept heatmaps.')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors text-left"
                >
                  <BarChart3 className="w-4 h-4 text-orange-400" />
                  <span>Performance</span>
                </button>
              </div>
            </div>
          </div>

          {/* User footer info */}
          <div className="p-4 border-t border-[#1E293B] bg-[#0A0E1B] flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                {userInitial}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Backdrop for mobile sidebar drawer */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed top-16 inset-0 bg-black/70 backdrop-blur-sm z-30 lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Feature Coming Soon Modal */}
      <ComingSoonModal
        isOpen={modalFeature.isOpen}
        featureTitle={modalFeature.title}
        description={modalFeature.desc}
        onClose={() => setModalFeature({ isOpen: false, title: '' })}
      />

      {/* Enter College Test Link / Code Modal */}
      {isTestCodeModalOpen && (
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
                onClick={() => setIsTestCodeModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLaunchTestCode} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Test Link or Invite Code
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={testCodeInput}
                  onChange={(e) => setTestCodeInput(e.target.value)}
                  placeholder="e.g. COL-LMUMTB or http://.../test/COL-LMUMTB"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B1020] border border-[#1E293B] text-white text-sm focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTestCodeModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#1E293B] text-xs text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-white text-xs font-semibold shadow-lg shadow-indigo-500/20"
                >
                  Start Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
