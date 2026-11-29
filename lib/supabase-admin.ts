import { createClient } from '@supabase/supabase-js';
import { getServerEnv } from '@/lib/env';
import { demoAdmin, isDemo } from '@/lib/demo';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;
let client: ReturnType<typeof createClient<Db>> | undefined;
export function getSupabaseAdmin() {
  if (isDemo()) return demoAdmin() as unknown as ReturnType<typeof createClient<Db>>;
  if (!client) {
    const env = getServerEnv();
    client = createClient<Db>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
