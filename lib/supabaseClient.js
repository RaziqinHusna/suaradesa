import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://qnwkadypaaxjcmhtmudg.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFud2thZHlwYWF4amNtaHRtdWRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTM2MzIsImV4cCI6MjA3NzkyOTYzMn0.-7SdQHj4Iqy9GJU2UX5zd88o0DGx_f_abZeMraFBgxI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
});

