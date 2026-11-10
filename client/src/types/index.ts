export type UserRole = 'STUDENT' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
}

export interface AuthState {
  user: UserProfile | null;
  sessionToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AssessmentModuleInfo {
  id: string;
  title: string;
  tagline: string;
  description: string;
  iconName: string;
  category: 'role' | 'practice' | 'revision' | 'interview' | 'technical';
  badge?: string;
}
