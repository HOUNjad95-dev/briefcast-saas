'use client';
import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';

export function DataControls() {
  const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  async function erase() {
    setBusy(true); setMsg('');
    const r = await fetch('/api/data', { method: 'DELETE' }); const j = await r.json().catch(() => ({}));
    setBusy(false); setSure(false);
    setMsg(r.ok ? `Suppression faite : ${j.deleted ?? 0} réunion(s) et leurs fichiers audio effacés.` : (j.error || 'Suppression impossible.'));
  }
  return <div className="mt-5 space-y-5">
    <div><a className="secondary-btn inline-flex items-center gap-2" href="/api/data" download><Download size={16}/> Télécharger mes données (JSON)</a><p className="muted mt-2 text-xs">Réunions, transcriptions, synthèses, décisions et actions liées à ce compte. L’audio n’est pas inclus.</p></div>
    <div className="rounded-xl border border-red-200 p-4"><p className="font-bold">Supprimer toutes mes réunions et fichiers</p><p className="muted mt-1 text-sm">Efface définitivement les réunions, les liens de partage et les fichiers audio de ce compte. Action irréversible.</p>
      <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={sure} onChange={e => setSure(e.target.checked)} className="mt-1"/> Je comprends que la suppression est définitive.</label>
      <button type="button" className="btn mt-3 inline-flex items-center gap-2" disabled={!sure || busy} onClick={erase}><Trash2 size={16}/>{busy ? 'Suppression…' : 'Supprimer maintenant'}</button></div>
    {msg && <p className="rounded-lg bg-zinc-50 p-3 text-sm" role="status">{msg}</p>}
  </div>;
}
