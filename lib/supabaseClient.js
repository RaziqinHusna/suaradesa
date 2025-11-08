import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "***REMOVED***";
const supabaseAnonKey = "***REMOVED***";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);