import { Request } from 'express';

export type UserRole = 'STUDENT' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  profile?: UserProfile;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
