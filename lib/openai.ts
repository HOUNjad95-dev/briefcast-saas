import OpenAI from 'openai';
import { z } from 'zod';
import { requireEnv } from '@/lib/env';

const outputSchema = z.object({
  summary: z.string().default(''),
  decisions: z.array(z.string()).default([]),
  actions: z.array(z.object({ task: z.string(), owner: z.string().nullable().default(null), due_date: z.string().nullable().default(null), status: z.enum(['todo','in_progress','done']).default('todo') })).default([]),
  key_points: z.array(z.string()).default([]),
});
export type MeetingOutput = z.infer<typeof outputSchema>;

let client: OpenAI | undefined;
function getOpenAI() {
  if (!client) client = new OpenAI({ apiKey: requireEnv('OPENAI_API_KEY') });
  return client;
}

export async function transcribeAudio(file: File) {
  return getOpenAI().audio.transcriptions.create({
    file,
    model: process.env.OPENAI_TRANSCRIPTION_MODEL || 'whisper-1',
    language: 'fr',
  });
}

export async function createMeetingSummary(transcript: string, context?: { agenda?: string; objectives?: string; participants?: string }): Promise<MeetingOutput> {
  const response = await getOpenAI().chat.completions.create({
    model: process.env.OPENAI_SUMMARY_MODEL || 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    temperature: 0.1,
    messages: [
      { role: 'system', content: 'Tu es un secrétaire de réunion rigoureux. N’invente aucune information. Distingue les décisions explicites des idées discutées. N’attribue une action, un responsable ou une échéance que si la transcription le permet ; sinon owner et due_date doivent être null. Retourne exclusivement un JSON conforme aux clés summary, decisions, actions, key_points. En français.' },
      { role: 'user', content: `Contexte de réunion :\nOrdre du jour : ${context?.agenda || 'Non fourni'}\nObjectifs : ${context?.objectives || 'Non fournis'}\nParticipants : ${context?.participants || 'Non fournis'}\n\nAnalyse cette transcription. Utilise le contexte pour organiser le résumé, sans traiter les objectifs comme des décisions déjà prises. Si elle est ambiguë, signale les incertitudes.\n\nTRANSCRIPTION :\n${transcript.slice(0, 90000)}` },
    ],
  });
  const raw = response.choices[0]?.message.content;
  if (!raw) throw new Error('Le modèle IA n’a retourné aucun résultat.');
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error('La réponse IA est illisible. Relancez le traitement.'); }
  return outputSchema.parse(parsed);
}
