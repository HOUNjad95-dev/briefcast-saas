// Mode démo : données fictives en mémoire, aucun service externe. Remis à zéro à chaque redémarrage.
import { cookies } from 'next/headers';

export const isDemo = () => process.env.DEMO_MODE === '1';
export const DEMO_EMAIL = process.env.DEMO_EMAIL || 'demo@briefcast.demo';
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Demo2026!';
export const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';
export const DEMO_COOKIE = 'briefcast_demo';

type Row = Record<string, unknown>;
type Store = { meetings: Row[]; meeting_deliveries: Row[]; files: Map<string, Buffer> };

function seed(): Store {
  const now = Date.now();
  const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60000).toISOString();
  const base = { user_id: DEMO_USER_ID, agenda: '', objectives: '', participants: '', processing_error: null, reviewed_by: null, audio_path: `${DEMO_USER_ID}/exemple.webm`, consent_confirmed_at: iso(300) };
  return {
    files: new Map(),
    meeting_deliveries: [],
    meetings: [
      { ...base, id: '11111111-1111-4111-8111-111111111111', title: 'Comité de pilotage, projet Alpha (exemple)', status: 'processed', created_at: iso(240), updated_at: iso(200), processed_at: iso(200), reviewed_at: iso(190), reviewed_by: DEMO_USER_ID,
        agenda: 'Avancement, budget, prochaines étapes', participants: 'Direction, chef de projet, responsable finance',
        transcript: 'Exemple fictif. Le chef de projet présente l’avancement : la phase 1 est terminée. Le budget est maintenu. La direction décide de lancer la phase 2 en janvier. Le responsable finance prépare le budget détaillé avant le 15 décembre.',
        summary: 'Exemple fictif. La phase 1 du projet Alpha est terminée et le budget reste inchangé. La direction a décidé de lancer la phase 2 en janvier. Le budget détaillé doit être préparé avant le 15 décembre.',
        decisions: ['Lancer la phase 2 en janvier', 'Maintenir le budget actuel'], key_points: ['Phase 1 terminée', 'Budget stable'],
        actions: [{ task: 'Préparer le budget détaillé de la phase 2', owner: 'Responsable finance', due_date: '2026-12-15', status: 'in_progress' }, { task: 'Informer les équipes du lancement', owner: null, due_date: null, status: 'todo' }, { task: 'Valider le calendrier de la phase 2', owner: 'Responsable finance', due_date: '2026-12-18', status: 'todo' }] },
      { ...base, id: '22222222-2222-4222-8222-222222222222', title: 'Assemblée générale de l’association (exemple)', status: 'processed', created_at: iso(120), updated_at: iso(100), processed_at: iso(100), reviewed_at: null,
        participants: 'Membres du bureau',
        transcript: 'Exemple fictif. Le président ouvre la séance. Le trésorier présente les comptes. Les membres votent la cotisation annuelle.',
        summary: 'Exemple fictif. Le trésorier a présenté les comptes et les membres ont voté la cotisation annuelle. Cette synthèse attend d’être relue et validée avant diffusion.',
        decisions: ['Cotisation annuelle votée'], key_points: ['Comptes présentés'], actions: [{ task: 'Envoyer le compte rendu aux membres', owner: 'Secrétaire', due_date: null, status: 'todo' }] },
    ],
  };
}

const g = globalThis as unknown as { __briefcastDemo?: Store };
export function store(): Store { return (g.__briefcastDemo ??= seed()); }

const defaults = () => ({ decisions: [], actions: [], key_points: [], status: 'uploaded', transcript: null, summary: null, processing_error: null, processed_at: null, reviewed_at: null, reviewed_by: null });

type Filter = (r: Row) => boolean;
class Query implements PromiseLike<{ data: unknown; error: { message: string } | null; count?: number }> {
  private mode: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private filters: Filter[] = []; private payload: Row = {}; private orderCol = ''; private asc = true; private lim = Infinity; private one = false; private head = false; private wantCount = false;
  constructor(private table: 'meetings' | 'meeting_deliveries') {}
  select(_cols?: string, opts?: { count?: string; head?: boolean }) { if (opts?.count) this.wantCount = true; if (opts?.head) this.head = true; return this; }
  insert(row: Row) { this.mode = 'insert'; this.payload = row; return this; }
  update(row: Row) { this.mode = 'update'; this.payload = row; return this; }
  delete() { this.mode = 'delete'; return this; }
  eq(col: string, val: unknown) { this.filters.push(r => r[col] === val); return this; }
  in(col: string, vals: unknown[]) { this.filters.push(r => vals.includes(r[col])); return this; }
  gte(col: string, val: string) { this.filters.push(r => String(r[col]) >= val); return this; }
  order(col: string, o?: { ascending?: boolean }) { this.orderCol = col; this.asc = o?.ascending !== false; return this; }
  limit(n: number) { this.lim = n; return this; }
  single() { this.one = true; return this; }
  then<T1, T2>(ok?: ((v: { data: unknown; error: { message: string } | null; count?: number }) => T1 | PromiseLike<T1>) | null, bad?: ((e: unknown) => T2 | PromiseLike<T2>) | null) {
    return Promise.resolve(this.run()).then(ok, bad);
  }
  private run() {
    const rows = store()[this.table];
    const now = new Date().toISOString();
    let out: Row[];
    if (this.mode === 'insert') {
      const row = { id: crypto.randomUUID(), created_at: now, updated_at: now, ...(this.table === 'meetings' ? defaults() : {}), ...this.payload };
      rows.push(row); out = [row];
    } else {
      out = rows.filter(r => this.filters.every(f => f(r)));
      if (this.mode === 'update') out.forEach(r => Object.assign(r, this.payload, { updated_at: new Date(Math.max(Date.now(), Date.parse(String(r.updated_at)) + 1)).toISOString() }));
      if (this.mode === 'delete') { const set = new Set(out); store()[this.table] = rows.filter(r => !set.has(r)) as never; }
    }
    if (this.orderCol) out = [...out].sort((a, b) => (String(a[this.orderCol]) < String(b[this.orderCol]) ? -1 : 1) * (this.asc ? 1 : -1));
    const count = out.length;
    out = out.slice(0, this.lim);
    if (this.one) return out[0] ? { data: out[0], error: null } : { data: null, error: { message: 'Aucune ligne trouvée.' } };
    return { data: this.head ? null : out, error: null, ...(this.wantCount ? { count } : {}) };
  }
}

function storageApi() {
  return { from: (_bucket: string) => ({
    async list(prefix: string, opts?: { search?: string }) {
      const names = [...store().files.keys()].filter(k => k.startsWith(`${prefix}/`)).map(k => k.slice(prefix.length + 1)).filter(n => !opts?.search || n.includes(opts.search));
      return { data: names.map(name => ({ name })), error: null };
    },
    async download(path: string) { const f = store().files.get(path); return f ? { data: new Blob([new Uint8Array(f)]), error: null } : { data: null, error: { message: 'Fichier introuvable.' } }; },
    async remove(paths: string[]) { paths.forEach(p => store().files.delete(p)); return { data: null, error: null }; },
  }) };
}

export function demoAdmin() {
  return { from: (t: 'meetings' | 'meeting_deliveries') => new Query(t), storage: storageApi() };
}

export async function demoServerClient() {
  const jar = await cookies();
  const logged = jar.get(DEMO_COOKIE)?.value === '1';
  return {
    from: (t: 'meetings' | 'meeting_deliveries') => new Query(t),
    auth: {
      async getUser() { return logged ? { data: { user: { id: DEMO_USER_ID, email: DEMO_EMAIL } }, error: null } : { data: { user: null }, error: { message: 'Non connecté' } }; },
      async signOut() { return { error: null }; },
      async exchangeCodeForSession() { return { error: null }; },
    },
  };
}

export function storeFile(path: string, data: Buffer) {
  const files = store().files;
  files.set(path, data);
  while (files.size > 5) files.delete(files.keys().next().value as string);
}

// Acceptation des conditions d'utilisation (démo) : date et version seulement, aucune donnée personnelle.
const gt = globalThis as unknown as { __bcTerms?: { at: string; version: string } };
export function recordTerms(version: string) { gt.__bcTerms = { at: new Date().toISOString(), version }; }
export function lastTerms() { return gt.__bcTerms ?? null; }
