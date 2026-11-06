'use client';
import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
export function ApproveSummary({ meetingId }: { meetingId: string }) {
  const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function approve(){setBusy(true);setError('');try{const response=await fetch(`/api/meetings/${meetingId}/review`,{method:'POST'});const result=await response.json();if(!response.ok)throw new Error(result.error||'Validation impossible.');location.reload();}catch(e){setError(e instanceof Error?e.message:'Erreur inattendue.');setBusy(false);}}
  return <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">Relisez la transcription, les décisions et les actions avant diffusion.</p><button className="btn mt-3" disabled={busy} onClick={approve}><BadgeCheck size={17}/>{busy?'Validation…':'J’ai vérifié et je valide la synthèse'}</button>{error&&<p className="mt-2 text-sm text-red-700">{error}</p>}</div>;
}
