import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateRole: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (sessionUser?: any) => {
    try {
      // Fetch profile from backend with a short 5s timeout so cold-start doesn't block auth
      const profilePromise = userService.getProfile();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('profile_timeout')), 5000)
      );
      const profile = await Promise.race([profilePromise, timeoutPromise]);
      setUser(profile);
    } catch (err) {
      // Backend unreachable or timed out — fall back to Supabase session or localStorage
      if (sessionUser) {
        setUser({
          id: sessionUser.id,
          email: sessionUser.email || '',
          name: sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0] || 'User',
          role: (sessionUser.user_metadata?.role as UserRole) || 'STUDENT',
        });
      } else {
        const local = authService.getLocalProfile();
        setUser(local);
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    // Check initial session
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!mounted) return;
        if (session?.user) {
          fetchProfile(session.user).finally(() => {
            if (mounted) setLoading(false);
          });
        } else {
          const local = authService.getLocalProfile();
          setUser(local);
          setLoading(false);
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!mounted) return;
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          if (session?.user) {
            await fetchProfile(session.user);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
        setLoading(false);
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    } else {
      // Offline / Local development session
      const local = authService.getLocalProfile();
      setUser(local);
      setLoading(false);
    }
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await authService.signIn(email, password);
      if (res.user) {
        await fetchProfile(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const res = await authService.signUp(email, password, name, 'STUDENT');
      if (res.user) {
        await fetchProfile(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user?.id) {
      await fetchProfile(user);
    }
  };

  const updateRole = async (newRole: UserRole) => {
    if (!user) return;
    const updated = { ...user, role: newRole };
    setUser(updated);
    authService.saveLocalProfile(updated);
    try {
      await authService.syncBackendProfile(user.name, newRole);
    } catch {
      // Backend sync optional in offline mode
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        refreshProfile,
        updateRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
