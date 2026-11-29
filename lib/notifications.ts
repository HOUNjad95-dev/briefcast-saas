import { Resend } from 'resend';
import { requireEnv } from '@/lib/env';

type MeetingNotice = { title: string; summary: string | null; decisions: string[]; actions: { task: string; owner?: string | null; due_date?: string | null }[] };
const textBody = (m: MeetingNotice) => `${m.title}\n\nSYNTHÈSE\n${m.summary || 'Aucune synthèse disponible.'}\n\nDÉCISIONS\n${m.decisions.length ? m.decisions.map(x => `• ${x}`).join('\n') : 'Aucune décision extraite.'}\n\nACTIONS\n${m.actions.length ? m.actions.map(x => `• ${x.task} — Responsable : ${x.owner || 'À définir'} — Échéance : ${x.due_date || 'À définir'}`).join('\n') : 'Aucune action extraite.'}\n\nGénéré par BriefCast.`;

export async function sendMeetingNotice(channel: string, recipient: string, meeting: MeetingNotice) {
  const body = textBody(meeting);
  if (channel === 'email') {
    const resend = new Resend(requireEnv('RESEND_API_KEY'));
    const result = await resend.emails.send({ from: requireEnv('EMAIL_FROM'), to: recipient, subject: `Synthèse de réunion — ${meeting.title}`, text: body });
    if (result.error) throw new Error(result.error.message);
    return { provider: 'resend', id: result.data?.id ?? null };
  }
  if (channel === 'slack' || channel === 'teams') {
    const url = requireEnv(channel === 'slack' ? 'SLACK_WEBHOOK_URL' : 'TEAMS_WEBHOOK_URL');
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(channel === 'slack' ? { text: body } : { text: body }) });
    if (!response.ok) throw new Error(`Le webhook ${channel} a répondu HTTP ${response.status}.`);
    return { provider: channel, id: null };
  }
  throw new Error('Canal de diffusion non pris en charge.');
}
