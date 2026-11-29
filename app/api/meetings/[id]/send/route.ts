import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { sendMeetingNotice } from '@/lib/notifications';
import { ensureShareLink } from '@/lib/share';

export const runtime = 'nodejs';
const schema = z.object({ channel: z.enum(['email','whatsapp','slack','teams']), recipient: z.string().trim().min(3).max(320) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const payload = schema.parse(await request.json());
    const admin = getSupabaseAdmin();
    const { data: meeting, error } = await admin.from('meetings').select('title,summary,decisions,actions,status,reviewed_at').eq('id', id).eq('user_id', user.id).single();
    if (error || !meeting) return NextResponse.json({ error: 'Réunion introuvable.' }, { status: 404 });
    if (meeting.status !== 'processed' || !meeting.summary) return NextResponse.json({ error: 'La synthèse doit être générée avant sa diffusion.' }, { status: 409 });
    if (!meeting.reviewed_at) return NextResponse.json({ error: 'La synthèse doit être relue et validée avant diffusion.' }, { status: 409 });
    if (payload.channel === 'whatsapp' && !/^\+?[1-9]\d{7,14}$/.test(payload.recipient.replace(/^whatsapp:/, ''))) return NextResponse.json({ error: 'Numéro WhatsApp invalide. Utilisez le format international, par exemple +229XXXXXXXX.' }, { status: 400 });
    if (payload.channel === 'email' && !z.string().email().safeParse(payload.recipient).success) return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 });
    const shared = await ensureShareLink(request, id, user.id);
    if (!shared.url) return NextResponse.json({ error: shared.error || 'Lien de partage impossible.' }, { status: shared.status || 500 });
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await admin.from('meeting_deliveries').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since);
    if ((count ?? 0) >= 20) return NextResponse.json({ error: 'Limite de 20 envois par 24 h atteinte.' }, { status: 429 });
    let result;
    try {
      result = await sendMeetingNotice(payload.channel, payload.recipient, { title: meeting.title, summary: meeting.summary, decisions: meeting.decisions || [], actions: meeting.actions || [] }, shared.url);
    } catch (sendError) {
      await admin.from('meeting_deliveries').insert({ meeting_id: id, user_id: user.id, channel: payload.channel, recipient: payload.recipient, provider: payload.channel, provider_message_id: null, status: 'failed' });
      throw sendError;
    }
    const { error: logError } = await admin.from('meeting_deliveries').insert({ meeting_id: id, user_id: user.id, channel: payload.channel, recipient: payload.recipient, provider: result.provider, provider_message_id: result.id, status: 'sent' });
    if (logError) console.error('[meetings:send:log]', logError);
    return NextResponse.json({ ok: true, channel: payload.channel, provider: result.provider, message: 'Transmission acceptée par le fournisseur.' });
  } catch (error) {
    console.error('[meetings:send]', error);
    return NextResponse.json({ error: error instanceof Error && (error.message === 'AUTH_REQUIRED' || error.message.startsWith('Le connecteur WhatsApp')) ? error.message : 'Échec de la diffusion. Vérifiez le destinataire et réessayez.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
