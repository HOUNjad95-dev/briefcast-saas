import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isLang } from '@/lib/languages';
import { createMeetingSummary, transcribeAudio } from '@/lib/ai';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  let id = '';
  let userId = '';
  let admin: ReturnType<typeof getSupabaseAdmin> | null = null;
  try {
    const body = await request.json().catch(() => ({})) as { language?: unknown };
    const language = isLang(body.language) ? body.language : 'fr';
    admin = getSupabaseAdmin();
    const { user } = await getApiUser();
    userId = user.id;
    id = (await params).id;
    const { data: meeting, error } = await admin.from('meetings').select('*').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    if (meeting.status === 'processed') return NextResponse.json({ ok: true, alreadyProcessed: true });
    const staleBefore = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    if (meeting.status === 'processing' && meeting.updated_at && meeting.updated_at > staleBefore) {
      return NextResponse.json({ error: 'Traitement déjà en cours. Patientez quelques minutes.' }, { status: 409 });
    }
    const { data: locked } = await admin.from('meetings').update({ status: 'processing', processing_error: null }).eq('id', id).eq('user_id', user.id).in('status', ['uploaded', 'failed', 'processing']).select('id');
    if (!locked || locked.length === 0) return NextResponse.json({ error: 'Traitement déjà en cours.' }, { status: 409 });
    const { data: blob, error: downloadError } = await admin.storage.from('meeting-audio').download(meeting.audio_path);
    if (downloadError || !blob) throw downloadError || new Error('Fichier audio inaccessible.');
    if (blob.size > 24 * 1024 * 1024) throw new Error('Fichier audio trop volumineux (24 Mo maximum). Compressez ou découpez l’enregistrement.');
    const fileName = meeting.audio_path.split('/').pop() || 'meeting-audio';
    const file = new File([blob], fileName, { type: blob.type || 'audio/mpeg' });
    const transcription = await transcribeAudio(file, language);
    const transcript = transcription.text?.trim();
    if (!transcript) throw new Error('Aucune parole détectée dans le fichier.');
    const output = await createMeetingSummary(transcript, { agenda: meeting.agenda, objectives: meeting.objectives, participants: meeting.participants }, language);
    const { error: updateError } = await admin.from('meetings').update({ transcript, summary: output.summary, decisions: output.decisions, actions: output.actions, key_points: output.key_points, status: 'processed', processed_at: new Date().toISOString(), processing_error: null }).eq('id', id).eq('user_id', user.id);
    if (updateError) throw updateError;
    return NextResponse.json({ ok: true, transcript, summary: output });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur de traitement IA.';
    if (id && userId && admin) await admin.from('meetings').update({ status: 'failed', processing_error: message.slice(0, 500) }).eq('id', id).eq('user_id', userId);
    console.error('[meetings:process]', error);
    const known = ['AUTH_REQUIRED', 'Aucune parole détectée', 'Fichier audio trop volumineux', 'La réponse IA est illisible'];
    const safe = known.some(k => message.startsWith(k)) ? message : 'Erreur de traitement. Réessayez.';
    return NextResponse.json({ error: safe }, { status: message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
