import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

export const isMock = !supabaseUrl || !supabaseKey;

// Mock database (in memory, resets on sleep)
export const mockDb = [];

export const supabase = isMock ? null : createClient(supabaseUrl, supabaseKey);
