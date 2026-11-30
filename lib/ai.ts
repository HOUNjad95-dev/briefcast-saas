import { z } from 'zod';
import type { LangCode } from './languages';
import { langLabel } from './languages';

export const outputSchema = z.object({
  summary: z.string().default(''),
  decisions: z.array(z.string()).default([]),
  actions: z.array(z.object({ task: z.string(), owner: z.string().nullish().transform(v => v ?? null), due_date: z.string().nullish().transform(v => v ?? null), status: z.preprocess(v => (v === 'in_progress' || v === 'done' ? v : 'todo'), z.enum(['todo','in_progress','done'])) })).default([]),
  key_points: z.array(z.string()).default([]),
});
export type MeetingOutput = z.infer<typeof outputSchema>;
type Context = { agenda?: string; objectives?: string; participants?: string };

const CHUNK_CHARS = 9000;
const MAX_TRANSCRIPT_CHARS = 180000;

export function chunkText(text: string, size = CHUNK_CHARS): string[] {
  const clean = text.trim();
  if (clean.length <= size) return clean ? [clean] : [];
  const chunks: string[] = [];
  let rest = clean;
  while (rest.length > size) {
    let cut = rest.lastIndexOf('. ', size);
    if (cut < size * 0.5) cut = rest.lastIndexOf(' ', size);
    if (cut < size * 0.5) cut = size;
    chunks.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

export function parseModelJson(raw: string): MeetingOutput {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('La réponse IA est illisible. Relancez le traitement.');
  let parsed: unknown;
  try { parsed = JSON.parse(raw.slice(start, end + 1)); } catch { throw new Error('La réponse IA est illisible. Relancez le traitement.'); }
  return outputSchema.parse(parsed);
}

export function mergeOutputs(parts: MeetingOutput[]): MeetingOutput {
  const uniq = (items: string[]) => [...new Set(items.map(x => x.trim()).filter(Boolean))];
  return {
    summary: parts.map(p => p.summary.trim()).filter(Boolean).join('\n\n'),
    decisions: uniq(parts.flatMap(p => p.decisions)),
    key_points: uniq(parts.flatMap(p => p.key_points)),
    actions: parts.flatMap(p => p.actions),
  };
}

const SYSTEM = 'Tu es un secrétaire de réunion rigoureux. N’invente aucune information. Distingue les décisions explicites des idées discutées. N’attribue une action, un responsable ou une échéance que si la transcription le permet ; sinon owner et due_date doivent être null. Retourne exclusivement un JSON avec les clés summary (texte), decisions (liste de textes), actions (liste d’objets task, owner, due_date, status), key_points (liste de textes). En français.';

const realProvider = () => (process.env.AI_PROVIDER || 'demo').toLowerCase();
// Démonstration publique : plafond d'appels IA par jour (mémoire du serveur), pour ne pas épuiser le quota gratuit.
const cap = { day: '', n: 0, summaryOk: new Set<string>() };
export function aiLimit() { return Number(process.env.AI_DEMO_DAILY_LIMIT || 15); }
function takeSlot(): boolean {
  if (process.env.DEMO_MODE !== '1') return true;
  const day = new Date().toISOString().slice(0, 10);
  if (cap.day !== day) { cap.day = day; cap.n = 0; }
  if (cap.n >= aiLimit()) return false;
  cap.n += 1; return true;
}
let lastWasReal = false;
function provider() { return realProvider() === 'demo' || !lastWasReal ? 'demo' : realProvider(); }
export const aiIsLive = () => realProvider() !== 'demo';

function cfConfig() {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) throw new Error('Configuration manquante : CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN.');
  return { account, token };
}

async function cfRun(model: string, body: unknown) {
  const { account, token } = cfConfig();
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => null) as { success?: boolean; result?: Record<string, unknown>; errors?: { message?: string }[] } | null;
  if (!response.ok || !json?.success) throw new Error(`Service IA indisponible (${json?.errors?.[0]?.message || response.status}).`);
  return json.result || {};
}

async function hfTranscribe(file: File): Promise<string> {
  const token = process.env.HF_TOKEN;
  const model = process.env.HF_FON_MODEL || 'inesassia/fonbench-mms-1b-fon-ft';
  if (!token) throw new Error('Configuration manquante : HF_TOKEN (jeton Hugging Face gratuit) pour le fon.');
  const url = process.env.HF_ASR_URL || `https://api-inference.huggingface.co/models/${model}`;
  const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': file.type || 'audio/webm' }, body: Buffer.from(await file.arrayBuffer()) });
  const json = await response.json().catch(() => null) as { text?: string; error?: string } | null;
  if (!response.ok || !json) throw new Error(`Service fon indisponible (${json?.error || response.status}). Le modèle gratuit peut être endormi ou absent : réessayez ou changez HF_ASR_URL.`);
  return String(json.text || '');
}

export async function transcribeAudio(file: File, language: LangCode = 'fr'): Promise<{ text: string }> {
  lastWasReal = false;
  if (realProvider() !== 'demo' && !takeSlot()) return { text: `Plafond quotidien de la démonstration atteint (${aiLimit()} traitements IA par jour) : transcription simulée. Revenez demain ou utilisez votre propre clé gratuite.` };
  if (realProvider() !== 'demo') lastWasReal = true;
  if (realProvider() === 'demo') return { text: `Mode démonstration : aucune transcription réelle (langue choisie : ${langLabel(language)}). Le service IA gratuit n’est pas configuré.` };
  if (language === 'fon') return { text: await hfTranscribe(file) };
  const audio = Buffer.from(await file.arrayBuffer()).toString('base64');
  const result = await cfRun(process.env.AI_TRANSCRIPTION_MODEL || '@cf/openai/whisper-large-v3-turbo', { audio, language: language === 'yo' ? 'yo' : 'fr' });
  return { text: String(result.text || '') };
}

async function summarizeChunk(text: string, context: Context, part: string): Promise<MeetingOutput> {
  const user = `Contexte de réunion :\nOrdre du jour : ${context.agenda || 'Non fourni'}\nObjectifs : ${context.objectives || 'Non fournis'}\nParticipants : ${context.participants || 'Non fournis'}\n\nAnalyse cette transcription (${part}). Les objectifs ne sont pas des décisions déjà prises. Signale les incertitudes.\n\nTRANSCRIPTION :\n${text}`;
  const result = await cfRun(process.env.AI_SUMMARY_MODEL || '@cf/meta/llama-3.1-8b-instruct', { messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }], temperature: 0.1, max_tokens: 1500, response_format: { type: 'json_object' } });
  const choice = (result.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content;
  const raw = typeof result.response === 'string' ? result.response : typeof choice === 'string' ? choice : JSON.stringify(result.response ?? '');
  return parseModelJson(raw);
}

export async function createMeetingSummary(transcript: string, context: Context = {}, language: LangCode = 'fr'): Promise<MeetingOutput> {
  if (provider() === 'demo') {
    return { summary: '[DÉMO] Résumé d’exemple, non issu de l’enregistrement. Configurez AI_PROVIDER=cloudflare pour une vraie synthèse.', decisions: ['[DÉMO] Exemple de décision'], key_points: ['[DÉMO] Exemple de point clé'], actions: [{ task: '[DÉMO] Exemple d’action', owner: null, due_date: null, status: 'todo' }] };
  }
  const truncated = transcript.length > MAX_TRANSCRIPT_CHARS;
  const chunks = chunkText(transcript.slice(0, MAX_TRANSCRIPT_CHARS));
  const parts: MeetingOutput[] = [];
  for (let i = 0; i < chunks.length; i++) parts.push(await summarizeChunk(chunks[i], context, `partie ${i + 1} sur ${chunks.length}`));
  const merged = mergeOutputs(parts);
  if (language !== 'fr') merged.summary = `Attention : transcription en ${langLabel(language)} de qualité limitée, et le résumé est fait par un modèle qui comprend mal cette langue. Relisez tout avant de valider.\n\n` + merged.summary;
  if (truncated) merged.summary += '\n\nAttention : l’enregistrement est très long, seule sa première partie a été analysée.';
  return merged;
}
