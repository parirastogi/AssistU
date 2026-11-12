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
  JUDGE0_API_URL: process.env.JUDGE0_API_URL || 'https://ce.judge0.com',
  JUDGE0_API_KEY: process.env.JUDGE0_API_KEY || '',
  JUDGE0_API_HOST: process.env.JUDGE0_API_HOST || '',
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
}
