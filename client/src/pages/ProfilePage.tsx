import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { formatDate } from '../lib/utils';
import {
  User,
  Mail,
  Shield,
  Calendar,
  Save,
  CheckCircle,
  AlertCircle,
  KeyRound,
  GraduationCap,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin access test state
  const [adminTestResult, setAdminTestResult] = useState<string | null>(null);
  const [adminTestLoading, setAdminTestLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setMessage({ type: 'error', text: 'Name cannot be empty' });
      return;
    }

    setIsSaving(true);
    setMessage(null);
    try {
      await userService.updateProfile({ name: name.trim() });
      await refreshProfile();
      setMessage({ type: 'success', text: 'Profile updated successfully in Supabase!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestAdminEndpoint = async () => {
    setAdminTestLoading(true);
    setAdminTestResult(null);
    try {
      const res = await userService.checkAdminAccess();
      setAdminTestResult(`✅ Access Granted: ${res.message}`);
    } catch (err: any) {
      setAdminTestResult(`❌ Access Denied (403 Forbidden): ${err.message}`);
    } finally {
      setAdminTestLoading(false);
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          User Profile
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your personal details and account role authenticated via Supabase.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Account Card */}
        <Card className="md:col-span-1 bg-[#111827] border-[#1E293B] flex flex-col justify-between">
          <CardHeader className="text-center pb-2">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-2xl font-bold text-white shadow-xl mx-auto mb-3">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <CardTitle className="text-lg text-white">{user?.name}</CardTitle>
            <CardDescription className="text-xs break-all text-slate-400">
              {user?.email}
            </CardDescription>

            <div className="pt-2">
              <Badge variant={isAdmin ? 'cyan' : 'primary'}>
                {isAdmin ? 'College Admin / Instructor' : 'Student Candidate'}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-4 border-t border-[#1E293B]">
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <KeyRound className="w-4 h-4 text-slate-500 shrink-0" />
              <div className="overflow-hidden">
                <span className="block text-slate-500 text-[10px] uppercase font-bold">User UUID</span>
                <span className="font-mono text-slate-300 truncate block">{user?.id}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <span className="block text-slate-500 text-[10px] uppercase font-bold">Joined</span>
                <span className="text-slate-300">{formatDate(user?.created_at)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Edit Profile Details */}
        <Card className="md:col-span-2 bg-[#111827] border-[#1E293B]">
          <CardHeader>
            <CardTitle className="text-base text-white">Account Details</CardTitle>
            <CardDescription className="text-xs">
              Synchronized securely between Supabase Auth and Express PostgreSQL database.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                label="Email Address"
                value={user?.email || ''}
                disabled
                leftIcon={<Mail className="w-4 h-4" />}
                helperText="Email is managed through Supabase Auth authentication."
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Assigned Platform Role
                </label>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0F172A] border border-[#1E293B]">
                  {isAdmin ? (
                    <GraduationCap className="w-5 h-5 text-cyan-400 shrink-0" />
                  ) : (
                    <Shield className="w-5 h-5 text-indigo-400 shrink-0" />
                  )}
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {isAdmin ? 'ADMIN (College Admin / Instructor)' : 'STUDENT (Candidate)'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {isAdmin
                        ? 'Has permissions to create & manage tests under the College Assessment module.'
                        : 'Standard candidate role with access to practice modules & tests.'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSaving}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Role Verification & Security Check Section */}
      <Card className="bg-[#111827] border-[#1E293B]">
        <CardHeader>
          <CardTitle className="text-base text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#6366F1]" />
            Backend Role Authorization Verification
          </CardTitle>
          <CardDescription className="text-xs">
            Verify that the Express backend's <code className="text-indigo-300">authorizeRole(['ADMIN'])</code> middleware enforces authorization correctly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-slate-400">
            Clicking this button sends an authenticated request to <code className="text-slate-300 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">GET /api/user/admin-only</code> with your Supabase Bearer token.
            {isAdmin
              ? ' Since you are an ADMIN, the backend will return a 200 OK success response.'
              : ' Since you are a STUDENT, the backend will reject the request with 403 Forbidden.'}
          </p>

          <Button
            variant="outline"
            size="sm"
            isLoading={adminTestLoading}
            onClick={handleTestAdminEndpoint}
          >
            Test Admin-Only Protected Endpoint
          </Button>

          {adminTestResult && (
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300">
              {adminTestResult}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
