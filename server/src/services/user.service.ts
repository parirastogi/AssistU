import { getSupabaseAdmin } from '../config/supabase';
import { UserProfile, UserRole } from '../types';

export class UserService {
  /**
   * Get user profile by ID
   */
  static async getProfileById(userId: string): Promise<UserProfile | null> {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // Record not found
        return null;
      }
      throw error;
    }

    return data as UserProfile;
  }

  /**
   * Upsert or create user profile in public.profiles table
   */
  static async upsertProfile(
    userId: string,
    email: string,
    name: string,
    role: UserRole = 'STUDENT'
  ): Promise<UserProfile> {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: userId,
          email,
          name,
          role,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data as UserProfile;
  }

  /**
   * Update existing user profile
   */
  static async updateProfile(
    userId: string,
    updates: Partial<Pick<UserProfile, 'name' | 'role'>>
  ): Promise<UserProfile> {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data as UserProfile;
  }
}
