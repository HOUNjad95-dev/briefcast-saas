import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser(); const { id } = await params; const admin = getSupabaseAdmin();
    const { data: meeting, error } = await admin.from('meetings').select('status,summary').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    if (meeting.status !== 'processed' || !meeting.summary) return NextResponse.json({ error: 'La synthèse doit être générée avant validation.' }, { status: 409 });
    const { error: updateError } = await admin.from('meetings').update({ reviewed_at: new Date().toISOString(), reviewed_by: user.id }).eq('id', id).eq('user_id', user.id);
    if (updateError) throw updateError;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Validation impossible.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
