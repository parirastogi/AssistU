import { Response, NextFunction } from 'express';
import { getSupabaseAdmin } from '../config/supabase';
import { env } from '../config/env';
import { AuthenticatedRequest, UserRole } from '../types';

/**
 * Dedicated authentication middleware for the AI Mock Interview module.
 *
 * Security guarantees:
 * - Always resolves user identity from the verified bearer token, NEVER from request body/query.
 * - Fails closed in production if token verification fails or Supabase is unconfigured/unreachable.
 * - Never falls back to the guest ADMIN account for production or failed verification requests.
 */
export async function authenticateMockInterviewUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Authentication bearer token is required.',
      });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Bearer token is empty.',
      });
      return;
    }

    const isProduction = env.NODE_ENV === 'production';

    // Explicit local development token support is strictly restricted to non-production
    if (token.startsWith('local-dev-token-')) {
      if (isProduction) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Development tokens are not accepted in production.',
        });
        return;
      }

      const parts = token.replace('local-dev-token-', '').split(':::');
      const userId = parts[0]?.trim();
      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Invalid development token format.',
        });
        return;
      }

      const role: UserRole = parts[1] === 'ADMIN' ? 'ADMIN' : 'STUDENT';
      const email = parts[2] || `${userId}@local.assistu.dev`;
      const name = parts[3] || 'Local Candidate';

      req.user = {
        id: userId,
        email,
        role,
        profile: {
          id: userId,
          email,
          name,
          role,
        },
      };
      next();
      return;
    }

    // Verify Supabase JWT strictly (fail closed on any verification error)
    let supabaseAdmin;
    try {
      supabaseAdmin = getSupabaseAdmin();
    } catch {
      res.status(503).json({
        success: false,
        error: 'Authentication service unavailable: Supabase server credentials are not configured.',
      });
      return;
    }

    const { data, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !data?.user) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid or expired authentication token.',
      });
      return;
    }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    const role: UserRole =
      profile?.role || (data.user.user_metadata?.role === 'ADMIN' ? 'ADMIN' : 'STUDENT');

    req.user = {
      id: data.user.id,
      email: data.user.email || '',
      role,
      profile: profile || undefined,
    };

    next();
  } catch (err: unknown) {
    console.error('[MockInterviewAuth] Authentication error:', err);
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Unable to verify user identity.',
    });
  }
}
