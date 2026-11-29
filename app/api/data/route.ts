import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';
const noAuth = (error: unknown) => error instanceof Error && error.message === 'AUTH_REQUIRED';

// Droit d'accès et portabilité : copie JSON des réunions de l'utilisateur (sans l'audio).
export async function GET() {
  try {
    const { user } = await getApiUser();
    const admin = getSupabaseAdmin();
    const { data: meetings, error } = await admin.from('meetings').select('id,title,agenda,objectives,participants,status,transcript,summary,decisions,key_points,actions,created_at,reviewed_at').eq('user_id', user.id);
    if (error) throw error;
    const body = JSON.stringify({ exporté_le: new Date().toISOString(), compte: user.email, réunions: meetings ?? [] }, null, 2);
    return new NextResponse(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="mes-donnees-briefcast.json"', 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: noAuth(error) ? 'AUTH_REQUIRED' : 'Export impossible.' }, { status: noAuth(error) ? 401 : 500 });
  }
}

// Droit à l'effacement : supprime toutes les réunions, les liens de partage et les fichiers audio de l'utilisateur.
export async function DELETE() {
  try {
    const { user } = await getApiUser();
    const admin = getSupabaseAdmin();
    const { data: rows, error: readError } = await admin.from('meetings').select('id,audio_path').eq('user_id', user.id);
    if (readError) throw readError;
    const paths = (rows ?? []).map(r => r.audio_path as string | null).filter((p): p is string => !!p && p.startsWith(`${user.id}/`));
    if (paths.length) await admin.storage.from('meeting-audio').remove(paths);
    const { error } = await admin.from('meetings').delete().eq('user_id', user.id);
    if (error) throw error;
    return NextResponse.json({ ok: true, deleted: rows?.length ?? 0 });
  } catch (error) {
    return NextResponse.json({ error: noAuth(error) ? 'AUTH_REQUIRED' : 'Suppression impossible.' }, { status: noAuth(error) ? 401 : 500 });
  }
}
