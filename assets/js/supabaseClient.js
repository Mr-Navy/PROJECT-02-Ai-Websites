const SUPABASE_URL = 'https://qchrnzuithuzfnrbzpnx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjaHJuenVpdGh1emZucmJ6cG54Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTI2MTUsImV4cCI6MjA4OTE2ODYxNX0.lNNyD_I93W8ROsPGQgU-_A_q2gKuUUZa7wsel_Lwe7I';

// Initialize Supabase Client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
