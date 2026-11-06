'use client';
import { useState } from 'react';
export function ShareMeeting({ meetingId, email }: { meetingId: string; email: string }) {
  const [channel, setChannel] = useState('email');
  const [recipient, setRecipient] = useState(email);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function send(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/meetings/${meetingId}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel, recipient }) });
      const result = await response.json();
      setMessage(response.ok ? `Transmission acceptée par ${result.provider}.` : result.error || 'Échec de la diffusion.');
    } catch { setMessage('Erreur réseau lors de la diffusion.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={send} className="card p-5"><h2 className="font-bold">Diffuser la synthèse</h2><p className="muted mt-1 text-sm">Choisissez un canal configuré dans les variables d’environnement.</p><div className="mt-4 grid gap-3 sm:grid-cols-[150px_1fr_auto]"><select className="field" value={channel} onChange={e=>{setChannel(e.target.value);setRecipient(e.target.value==='email'?email:e.target.value==='whatsapp'?'':'webhook-configure');}}><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option><option value="teams">Microsoft Teams</option><option value="slack">Slack</option></select><input className="field" required={channel==='email'||channel==='whatsapp'} disabled={channel==='slack'||channel==='teams'} value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder={channel==='email'?'destinataire@exemple.com':channel==='whatsapp'?'+229XXXXXXXX':'Webhook configuré côté serveur'} /><button className="btn" disabled={busy}>{busy?'Envoi…':'Envoyer'}</button></div>{message&&<p className="mt-3 text-sm text-zinc-600" role="status">{message}</p>}</form>;
}
