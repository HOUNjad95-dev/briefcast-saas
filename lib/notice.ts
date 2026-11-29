export type Notice = { title: string; summary: string | null; decisions: string[]; actions: { task: string; owner?: string | null; due_date?: string | null }[] };

export function buildNoticeText(m: Notice, link?: string): string {
  const base = `${m.title}\n\nSYNTHÈSE\n${m.summary || 'Aucune synthèse disponible.'}\n\nDÉCISIONS\n${m.decisions.length ? m.decisions.map(x => `• ${x}`).join('\n') : 'Aucune décision extraite.'}\n\nACTIONS\n${m.actions.length ? m.actions.map(x => `• ${x.task} - Responsable : ${x.owner || 'À définir'} - Échéance : ${x.due_date || 'À définir'}`).join('\n') : 'Aucune action extraite.'}`;
  return `${base}${link ? `\n\nCompte rendu complet : ${link}` : ''}\n\nGénéré par BriefCast.`;
}

// Alerte courte : titre + début de la synthèse + lien du compte rendu validé.
export function alertText(m: Notice, link: string): string {
  const head = `Compte rendu validé : ${m.title}`;
  const tail = `\n\nConsultez-le ici : ${link}`;
  const room = 700 - head.length - tail.length;
  const s = (m.summary || '').trim();
  const excerpt = room > 40 && s ? `\n\n${s.length > room ? s.slice(0, room - 1).trimEnd() + '…' : s}` : '';
  return `${head}${excerpt}${tail}`;
}

export function whatsappShortText(m: Notice, link?: string): string {
  if (link) return alertText(m, link);
  const full = buildNoticeText(m);
  const max = 1500;
  if (full.length <= max) return full;
  const note = '\n\n[Message raccourci, voir le compte rendu complet dans BriefCast.]';
  return full.slice(0, max - note.length).trimEnd() + note;
}

export function whatsappLink(m: Notice, phone?: string, link?: string): string {
  const digits = (phone || '').replace(/[^\d]/g, '');
  const base = digits.length >= 8 && digits.length <= 15 ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(whatsappShortText(m, link))}`;
}

export function mailtoLink(m: Notice, to?: string, link?: string): string {
  const body = buildNoticeText(m, link);
  const short = body.length > 1800 ? body.slice(0, 1800).trimEnd() + '\n\n[Message raccourci, voir le compte rendu complet dans BriefCast.]' : body;
  return `mailto:${to ? encodeURIComponent(to) : ''}?subject=${encodeURIComponent('Synthèse de réunion - ' + m.title)}&body=${encodeURIComponent(short)}`;
}

export function shareUrl(base: string, token: string): string {
  return `${base.replace(/\/+$/, '')}/s/${token}`;
}
