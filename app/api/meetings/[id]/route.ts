import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';

// Supprime une réunion (texte, actions, lien de partage) et son fichier audio.
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const admin = getSupabaseAdmin();
    const { data: row, error: readError } = await admin.from('meetings').select('id,audio_path').eq('id', id).eq('user_id', user.id).single();
    if (readError || !row) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    const path = row.audio_path as string | null;
    if (path && path.startsWith(`${user.id}/`)) await admin.storage.from('meeting-audio').remove([path]);
    if (new URL(request.url).searchParams.get('scope') === 'audio') {
      const { error: updateError } = await admin.from('meetings').update({ audio_path: '' }).eq('id', id).eq('user_id', user.id);
      if (updateError) throw updateError;
      return NextResponse.json({ ok: true, scope: 'audio' });
    }
    const { error } = await admin.from('meetings').delete().eq('id', id).eq('user_id', user.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    const auth = error instanceof Error && error.message === 'AUTH_REQUIRED';
    return NextResponse.json({ error: auth ? 'AUTH_REQUIRED' : 'Suppression impossible.' }, { status: auth ? 401 : 500 });
  }
}
