import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getServerEnv } from '@/lib/env';
import { demoServerClient, isDemo } from '@/lib/demo';

export async function createClient() {
  if (isDemo()) return (await demoServerClient()) as unknown as Awaited<ReturnType<typeof realClient>>;
  return realClient();
}

async function realClient() {
  const env = getServerEnv();
  const store = await cookies();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() { return store.getAll(); },
      setAll(cookiesToSet: { name: string; value: string; options?: Parameters<typeof store.set>[2] }[]) {
        try { cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Server Components cannot write cookies. */ }
      },
    },
  });
}
