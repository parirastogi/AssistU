import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',

  // Judge0 Secure Sandbox Configuration
  JUDGE0_API_URL: process.env.JUDGE0_API_URL || 'http://localhost:2358',
  JUDGE0_API_KEY: process.env.JUDGE0_API_KEY || '',
  JUDGE0_API_HOST: process.env.JUDGE0_API_HOST || '',
  JUDGE0_AUTH_TOKEN: process.env.JUDGE0_AUTH_TOKEN || '',
  USE_JUDGE0: process.env.USE_JUDGE0 !== 'false',

  // Google Gemini AI Configuration (Mock Interview Module — Server-Side Only)
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
  GEMINI_TIMEOUT_MS: process.env.GEMINI_TIMEOUT_MS ? parseInt(process.env.GEMINI_TIMEOUT_MS, 10) : 30000,
};

export function validateEnv() {
  const missing: string[] = [];
  if (!env.SUPABASE_URL || env.SUPABASE_URL.includes('your-supabase-project')) {
    missing.push('SUPABASE_URL');
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY.includes('your-supabase-service-role-key')) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  if (missing.length > 0) {
    console.warn(`\n⚠️  [CONFIG WARNING] Missing or default Supabase configuration: ${missing.join(', ')}`);
    console.warn('   Please provide valid Supabase credentials in server/.env for authenticated database operations.\n');
  }

  // Judge0 configuration notice
  if (env.USE_JUDGE0) {
    const isRapidApi = Boolean(env.JUDGE0_API_HOST || env.JUDGE0_API_URL.includes('rapidapi'));
    console.log(`🔒 [Judge0] Sandbox execution is ENABLED (Endpoint: ${env.JUDGE0_API_URL}${isRapidApi ? ' via RapidAPI' : ' [Self-Hosted / Local]'})`);
  } else {
    console.log(`⚠️  [Judge0] USE_JUDGE0=false: Sandbox execution will use fallback local runner.`);
  }
}
