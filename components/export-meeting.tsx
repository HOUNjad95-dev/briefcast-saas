'use client';
import { useState } from 'react';
import { Calendar, ClipboardCopy, Download } from 'lucide-react';
import { buildNoticeText, type Notice } from '@/lib/notice';

const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
function ics(title: string, actions: Notice['actions']) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const events = actions.filter(a => a.due_date && /^\d{4}-\d{2}-\d{2}$/.test(a.due_date)).map((a, i) => {
    const d = a.due_date!.replace(/-/g, ''); const next = new Date(a.due_date! + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    return ['BEGIN:VEVENT', `UID:briefcast-${stamp}-${i}@briefcast.demo`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:${esc(a.task)}`, `DESCRIPTION:${esc(`Action issue de la réunion : ${title}${a.owner ? ` · Responsable : ${a.owner}` : ''}`)}`, 'END:VEVENT'].join('\r\n');
  });
  return { text: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BriefCast//FR', ...events, 'END:VCALENDAR'].join('\r\n'), count: events.length };
}
function save(name: string, type: string, text: string) { const url = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }

export function ExportMeeting({ notice }: { notice: Notice }) {
  const [msg, setMsg] = useState('');
  const text = buildNoticeText(notice); const cal = ics(notice.title, notice.actions);
  const slug = notice.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'reunion';
  async function copy() {
    try { await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(() => no(new Error('délai')), 1500))]); setMsg('Compte rendu copié.'); return; } catch { /* repli ci-dessous */ }
    try { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); setMsg(ok ? 'Compte rendu copié.' : 'Copie impossible : utilisez le téléchargement.'); } catch { setMsg('Copie impossible : utilisez le téléchargement.'); }
  }
  return <section className="card mt-5 p-5" aria-labelledby="export-title"><h2 id="export-title" className="font-bold">Garder une copie</h2><p className="muted mt-1 text-sm">Gratuit, sur votre appareil, sans envoi à personne. Le compte rendu validé en texte, et les actions avec échéance dans votre agenda.</p>
    <div className="mt-3 flex flex-wrap gap-3"><button type="button" className="secondary-btn" onClick={copy}><ClipboardCopy size={16}/> Copier le texte</button><button type="button" className="secondary-btn" onClick={() => save(`compte-rendu-${slug}.txt`, 'text/plain;charset=utf-8', text)}><Download size={16}/> Télécharger (.txt)</button><button type="button" className="secondary-btn" disabled={!cal.count} onClick={() => { save(`actions-${slug}.ics`, 'text/calendar;charset=utf-8', cal.text); setMsg(`${cal.count} action(s) ajoutée(s) au fichier agenda.`); }}><Calendar size={16}/> Actions vers l’agenda (.ics)</button></div>
    {!cal.count && <p className="muted mt-2 text-xs">Aucune action n’a d’échéance : le fichier agenda est indisponible.</p>}
    {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}</section>;
}
