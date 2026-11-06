'use client';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
export function ReprocessMeeting({ meetingId }: { meetingId: string }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function retry() {
    setBusy(true); setError('');
    try { const response = await fetch(`/api/meetings/${meetingId}/process`, { method: 'POST' }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Échec du traitement.'); location.reload(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Erreur inattendue.'); setBusy(false); }
  }
  return <div className="mt-4"><button className="secondary-btn" disabled={busy} onClick={retry}><RefreshCw size={16}/>{busy?'Relance…':'Relancer le traitement IA'}</button>{error&&<p className="mt-2 text-sm text-red-600">{error}</p>}</div>;
}
