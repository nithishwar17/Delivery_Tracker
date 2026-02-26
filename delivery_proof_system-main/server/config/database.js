import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables from server/.env
dotenv.config({ path: './.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log("Loaded URL:", supabaseUrl);
  console.log("Loaded KEY:", supabaseKey);
  throw new Error('Missing Supabase credentials');
}

export const supabase = createClient(supabaseUrl, supabaseKey);