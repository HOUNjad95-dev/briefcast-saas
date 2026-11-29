import { Resend } from 'resend';
import { requireEnv } from '@/lib/env';

import { buildNoticeText, whatsappShortText, type Notice as MeetingNotice } from '@/lib/notice';

export function whatsappConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM);
}

export async function sendMeetingNotice(channel: string, recipient: string, meeting: MeetingNotice, link?: string) {
  const body = buildNoticeText(meeting, link);
  if (channel === 'email') {
    const resend = new Resend(requireEnv('RESEND_API_KEY'));
    const result = await resend.emails.send({ from: requireEnv('EMAIL_FROM'), to: recipient, subject: `Synthèse de réunion — ${meeting.title}`, text: body });
    if (result.error) throw new Error(result.error.message);
    return { provider: 'resend', id: result.data?.id ?? null };
  }
  if (channel === 'whatsapp') {
    if (!whatsappConfigured()) throw new Error('Le connecteur WhatsApp (Twilio) n’est pas configuré.');
    const sid = requireEnv('TWILIO_ACCOUNT_SID');
    const token = requireEnv('TWILIO_AUTH_TOKEN');
    const from = requireEnv('TWILIO_WHATSAPP_FROM');
    const to = recipient.startsWith('whatsapp:') ? recipient : `whatsapp:${recipient}`;
    const params = new URLSearchParams({ From: from, To: to, Body: whatsappShortText(meeting, link) });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST', headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: params,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Échec de l’envoi WhatsApp via Twilio.');
    return { provider: 'twilio', id: result.sid ?? null };
  }
  if (channel === 'slack' || channel === 'teams') {
    const url = requireEnv(channel === 'slack' ? 'SLACK_WEBHOOK_URL' : 'TEAMS_WEBHOOK_URL');
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(channel === 'slack' ? { text: body } : { text: body }) });
    if (!response.ok) throw new Error(`Le webhook ${channel} a répondu HTTP ${response.status}.`);
    return { provider: channel, id: null };
  }
  throw new Error('Canal de diffusion non pris en charge.');
}
