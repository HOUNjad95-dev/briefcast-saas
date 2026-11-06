import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export async function requireUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login');
  return { supabase, user };
}

export async function getApiUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error('AUTH_REQUIRED');
  return { supabase, user };
}
