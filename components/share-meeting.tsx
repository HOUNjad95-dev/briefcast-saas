'use client';
import { useState } from 'react';
import { buildNoticeText, mailtoLink, whatsappLink, type Notice } from '@/lib/notice';

type Props = { meetingId: string; email: string; notice: Notice; whatsappConnector: boolean; demo: boolean };

export function ShareMeeting({ meetingId, email, notice, whatsappConnector, demo }: Props) {
  const [channel, setChannel] = useState(demo ? 'wa-link' : 'email');
  const [recipient, setRecipient] = useState(demo ? '' : email);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const isLink = channel === 'wa-link' || channel === 'mail-link';
  const needsRecipient = channel === 'email' || channel === 'whatsapp';
  const isMail = channel === 'mail-link';

  function onChannel(value: string) {
    setChannel(value); setMessage('');
    setRecipient(value === 'email' ? email : value === 'slack' || value === 'teams' ? 'webhook-configure' : '');
  }
  async function send(e: React.FormEvent) {
    e.preventDefault(); setMessage('');
    if (isLink) {
      setBusy(true);
      let link = '';
      try { const r = await fetch(`/api/meetings/${meetingId}/share`, { method: 'POST' }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Lien impossible.'); link = j.url; } catch (err) { setMessage(err instanceof Error ? err.message : 'Lien impossible.'); setBusy(false); return; }
      setBusy(false);
      fetch(`/api/meetings/${meetingId}/deliveries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel: isMail ? 'email' : 'whatsapp', recipient }) }).catch(() => undefined);
      if (isMail) { window.location.href = mailtoLink(notice, recipient.includes('@') ? recipient : '', link); setMessage('Votre messagerie s’ouvre avec le texte validé. Vous relisez et vous envoyez vous-même.'); return; }
      window.open(whatsappLink(notice, recipient, link), '_blank', 'noopener,noreferrer');
      setMessage('WhatsApp s’ouvre avec le texte validé. Vous choisissez le contact et vous envoyez vous-même.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/meetings/${meetingId}/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel, recipient }) });
      const result = await response.json();
      setMessage(response.ok ? `Transmission acceptée par ${result.provider}.` : result.error || 'Échec de la diffusion.');
    } catch { setMessage('Erreur réseau lors de la diffusion.'); }
    finally { setBusy(false); }
  }
  async function copy() {
    try { const r = await fetch(`/api/meetings/${meetingId}/share`, { method: 'POST' }); const j = await r.json(); if (!r.ok) throw new Error(j.error); await navigator.clipboard.writeText(buildNoticeText(notice, j.url)); setMessage('Texte et lien copiés.'); } catch { setMessage('Copie impossible sur cet appareil.'); }
  }
  return <form onSubmit={send} className="card p-5"><h2 className="font-bold">Diffuser la synthèse</h2><p className="muted mt-1 text-sm">Seule une synthèse validée peut être diffusée. Les liens WhatsApp et e-mail sont gratuits : vous envoyez le message vous-même. Le numéro ou l’adresse saisi sert seulement à préparer le message et à l’historique de diffusion ; saisissez-le uniquement si la personne est d’accord.</p><div className="mt-4 grid gap-3 sm:grid-cols-[230px_1fr_auto]"><select aria-label="Canal de diffusion" className="field" value={channel} onChange={e=>onChannel(e.target.value)}><option value="wa-link">WhatsApp (alerte avec lien, gratuit)</option><option value="mail-link">E-mail (ouvre votre messagerie, gratuit)</option>{!demo&&<option value="email">E-mail (envoi automatique)</option>}{!demo&&<option value="whatsapp" disabled={!whatsappConnector}>{whatsappConnector?'WhatsApp (connecteur Twilio, payant)':'WhatsApp connecteur (non configuré)'}</option>}{!demo&&<option value="teams">Microsoft Teams</option>}{!demo&&<option value="slack">Slack</option>}</select><input aria-label={isMail?'Adresse e-mail (facultatif)':isLink?'Numéro WhatsApp (facultatif)':'Destinataire'} className="field" required={needsRecipient} disabled={channel==='slack'||channel==='teams'} value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder={channel==='email'||isMail?'destinataire@exemple.com':isLink?'+229XXXXXXXX (facultatif)':channel==='whatsapp'?'+229XXXXXXXX':'Webhook configuré côté serveur'} /><button className="btn" disabled={busy}>{isMail?'Ouvrir ma messagerie':isLink?'Ouvrir WhatsApp':busy?'Envoi…':'Envoyer'}</button></div><button type="button" onClick={copy} className="secondary-btn mt-3">Copier le texte</button>{message&&<p className="mt-3 text-sm text-zinc-600" role="status">{message}</p>}</form>;
}
