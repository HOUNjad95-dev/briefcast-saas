import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { createMeetingSummary, transcribeAudio } from '@/lib/openai';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  let id = '';
  let userId = '';
  let admin: ReturnType<typeof getSupabaseAdmin> | null = null;
  try {
    admin = getSupabaseAdmin();
    const { user } = await getApiUser();
    userId = user.id;
    id = (await params).id;
    const { data: meeting, error } = await admin.from('meetings').select('*').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    if (meeting.status === 'processed') return NextResponse.json({ ok: true, alreadyProcessed: true });
    await admin.from('meetings').update({ status: 'processing', processing_error: null }).eq('id', id).eq('user_id', user.id);
    const { data: blob, error: downloadError } = await admin.storage.from('meeting-audio').download(meeting.audio_path);
    if (downloadError || !blob) throw downloadError || new Error('Fichier audio inaccessible.');
    const fileName = meeting.audio_path.split('/').pop() || 'meeting-audio';
    const file = new File([blob], fileName, { type: blob.type || 'audio/mpeg' });
    const transcription = await transcribeAudio(file);
    const transcript = transcription.text?.trim();
    if (!transcript) throw new Error('Aucune parole détectée dans le fichier.');
    const output = await createMeetingSummary(transcript, { agenda: meeting.agenda, objectives: meeting.objectives, participants: meeting.participants });
    const { error: updateError } = await admin.from('meetings').update({ transcript, summary: output.summary, decisions: output.decisions, actions: output.actions, key_points: output.key_points, status: 'processed', processed_at: new Date().toISOString(), processing_error: null }).eq('id', id).eq('user_id', user.id);
    if (updateError) throw updateError;
    return NextResponse.json({ ok: true, transcript, summary: output });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur de traitement IA.';
    if (id && userId && admin) await admin.from('meetings').update({ status: 'failed', processing_error: message.slice(0, 500) }).eq('id', id).eq('user_id', userId);
    console.error('[meetings:process]', error);
    return NextResponse.json({ error: message }, { status: message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
