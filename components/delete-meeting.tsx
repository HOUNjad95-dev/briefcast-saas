'use client';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
export function DeleteMeeting({ meetingId }: { meetingId: string }) {
  const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [audioMsg, setAudioMsg] = useState('');
  async function removeAudio() {
    setBusy(true); setError('');
    const r = await fetch(`/api/meetings/${meetingId}?scope=audio`, { method: 'DELETE' });
    setBusy(false);
    if (r.ok) setAudioMsg('Fichier audio supprimé. Le texte, la synthèse et la trace de consentement sont conservés.'); else setError((await r.json().catch(() => ({}))).error || 'Suppression impossible.');
  }
  async function remove() {
    setBusy(true); setError('');
    const r = await fetch(`/api/meetings/${meetingId}`, { method: 'DELETE' });
    if (r.ok) { location.href = '/dashboard'; return; }
    setBusy(false); setError((await r.json().catch(() => ({}))).error || 'Suppression impossible.');
  }
  return <section className="card mt-5 p-5"><h2 className="font-bold">Supprimer cette réunion</h2><p className="muted mt-1 text-sm">Efface le fichier audio, la transcription, la synthèse, les actions et le lien de partage. Irréversible. À utiliser si un participant le demande.</p>
    <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={sure} onChange={e => setSure(e.target.checked)} className="mt-1"/> Je comprends que la suppression est définitive.</label>
    <button type="button" className="btn mt-3 inline-flex items-center gap-2" disabled={!sure || busy} onClick={remove}><Trash2 size={16}/>{busy ? 'Suppression…' : 'Supprimer la réunion et l’audio'}</button>
    <div className="mt-4 border-t border-zinc-100 pt-4"><p className="muted text-sm">Ou supprimez seulement la voix : le texte, la synthèse et la trace de consentement restent.</p><button type="button" className="secondary-btn mt-2" disabled={busy} onClick={removeAudio}>Supprimer seulement l’audio</button>{audioMsg && <p className="mt-2 text-sm" role="status">{audioMsg}</p>}</div>
    {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}</section>;
}
