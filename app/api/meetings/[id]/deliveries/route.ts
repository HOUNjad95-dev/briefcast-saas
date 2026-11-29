import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';
// Journal des diffusions faites à la main (lien WhatsApp ou e-mail ouvert par l'utilisateur).
const schema = z.object({ channel: z.enum(['email', 'whatsapp']), recipient: z.string().trim().max(320).optional() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const payload = schema.parse(await request.json());
    const admin = getSupabaseAdmin();
    const { data: meeting } = await admin.from('meetings').select('id,reviewed_at').eq('id', id).eq('user_id', user.id).single();
    if (!meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    if (!meeting.reviewed_at) return NextResponse.json({ error: 'La synthèse doit être validée avant diffusion.' }, { status: 409 });
    const { error } = await admin.from('meeting_deliveries').insert({ meeting_id: id, user_id: user.id, channel: payload.channel, recipient: payload.recipient || 'choisi dans l’application', provider: 'lien-manuel', provider_message_id: null, status: 'ouvert' });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === 'AUTH_REQUIRED' ? error.message : 'Journal impossible.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
