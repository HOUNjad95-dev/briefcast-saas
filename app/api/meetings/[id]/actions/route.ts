import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const schema = z.object({ index: z.number().int().min(0), status: z.enum(['todo','in_progress','done']) });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const input = schema.parse(await request.json());
    const admin = getSupabaseAdmin();
    const { data: meeting, error } = await admin.from('meetings').select('actions,updated_at').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    const actions = Array.isArray(meeting.actions) ? [...meeting.actions] as Record<string, unknown>[] : [];
    if (!actions[input.index]) return NextResponse.json({ error: 'Action introuvable.' }, { status: 404 });
    actions[input.index] = { ...actions[input.index], status: input.status };
    const { error: updateError } = await admin.from('meetings').update({ actions }).eq('id', id).eq('user_id', user.id).eq('updated_at', meeting.updated_at);
    if (updateError) throw updateError;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Impossible de modifier cette action.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 400 });
  }
}
