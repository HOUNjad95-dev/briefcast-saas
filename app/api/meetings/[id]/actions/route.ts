import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
const schema = z.union([
  z.object({ index: z.number().int().min(0), status: z.enum(['todo','in_progress','done']) }),
  z.object({ shifts: z.array(z.object({ index: z.number().int().min(0), due_date: date })).min(1).max(50) }),
]);
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const input = schema.parse(await request.json());
    const admin = getSupabaseAdmin();
    const { data: meeting, error } = await admin.from('meetings').select('actions,updated_at').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    const actions = Array.isArray(meeting.actions) ? [...meeting.actions] as Record<string, unknown>[] : [];
    if ('shifts' in input) {
      if (input.shifts.some(x => !actions[x.index])) return NextResponse.json({ error: 'Action introuvable.' }, { status: 404 });
      for (const x of input.shifts) actions[x.index] = { ...actions[x.index], due_date: x.due_date };
    } else {
      if (!actions[input.index]) return NextResponse.json({ error: 'Action introuvable.' }, { status: 404 });
      actions[input.index] = { ...actions[input.index], status: input.status };
    }
    const { error: updateError } = await admin.from('meetings').update({ actions }).eq('id', id).eq('user_id', user.id).eq('updated_at', meeting.updated_at);
    if (updateError) throw updateError;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Impossible de modifier cette action.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 400 });
  }
}
