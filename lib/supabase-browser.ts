import { createBrowserClient } from '@supabase/ssr';

// En démo, le navigateur passe par /api/demo/* au lieu de Supabase.
function demoBrowserClient() {
  return {
    auth: { async getUser() { const r = await fetch('/api/demo/user'); const j = await r.json().catch(() => ({ user: null })); return { data: { user: r.ok ? j.user : null } }; } },
    storage: { from: (_bucket: string) => ({
      async upload(path: string, file: File) {
        const form = new FormData(); form.append('path', path); form.append('file', file);
        const r = await fetch('/api/demo/upload', { method: 'POST', body: form });
        return { error: r.ok ? null : new Error((await r.json().catch(() => ({}))).error || 'Téléversement impossible.') };
      },
      async remove(_paths: string[]) { return { error: null }; },
    }) },
  };
}

export function createBrowserSupabase(demo = false) {
  if (demo) return demoBrowserClient() as unknown as ReturnType<typeof createBrowserClient>;
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
