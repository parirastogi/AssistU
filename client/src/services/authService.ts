import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { apiClient } from './api';
import { UserRole, UserProfile } from '../types';

const LOCAL_STORAGE_KEY = 'assistu_local_user';

export const authService = {
  /**
   * Register new user with Supabase Auth or local storage fallback
   */
  async signUp(email: string, password: string, name: string, role: UserRole = 'STUDENT') {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          try {
            await this.syncBackendProfile(name, role);
          } catch (syncErr) {
            console.warn('Initial backend sync deferred:', syncErr);
          }
        }

        return data;
      } catch (err: any) {
        console.warn('Supabase signup failed, falling back to local session:', err);
      }
    }

    // Local development session fallback
    const localUser: UserProfile = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email,
      name,
      role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localUser));

    return {
      user: {
        id: localUser.id,
        email: localUser.email,
        user_metadata: { name: localUser.name, role: localUser.role },
      },
      session: {
        access_token: `local-dev-token-${localUser.id}:::${localUser.role}:::${localUser.email}:::${localUser.name}`,
        user: localUser,
      },
    } as any;
  },

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string) {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        return data;
      } catch (err: any) {
        console.warn('Supabase signin failed, falling back to local session:', err);
      }
    }

    // Check existing local session or create default
    const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
    let localUser: UserProfile;

    if (existing) {
      try {
        localUser = JSON.parse(existing);
        localUser.email = email;
      } catch {
        localUser = {
          id: 'usr_' + Math.random().toString(36).substring(2, 9),
          email,
          name: email.split('@')[0],
          role: 'STUDENT',
          created_at: new Date().toISOString(),
        };
      }
    } else {
      localUser = {
        id: 'usr_' + Math.random().toString(36).substring(2, 9),
        email,
        name: email.split('@')[0],
        role: 'STUDENT',
        created_at: new Date().toISOString(),
      };
    }

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localUser));

    return {
      user: {
        id: localUser.id,
        email: localUser.email,
        user_metadata: { name: localUser.name, role: localUser.role },
      },
      session: {
        access_token: `local-dev-token-${localUser.id}:::${localUser.role}:::${localUser.email}:::${localUser.name}`,
        user: localUser,
      },
    } as any;
  },

  /**
   * Sign out current user
   */
  async signOut() {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase signOut error:', err);
      }
    }
  },

  /**
   * Get stored local profile if any
   */
  getLocalProfile(): UserProfile | null {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  /**
   * Save local profile updates
   */
  saveLocalProfile(profile: UserProfile): void {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
  },

  /**
   * Sync profile with Express backend API
   */
  async syncBackendProfile(name?: string, role?: UserRole): Promise<UserProfile> {
    const response = await apiClient.post<{ success: boolean; data: UserProfile }>(
      '/auth/profile',
      { name, role }
    );
    return response.data.data;
  },

  /**
   * Request password reset email
   */
  async resetPassword(email: string) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      return data;
    }
    return { message: 'Reset email simulated for local development.' };
  },
};
