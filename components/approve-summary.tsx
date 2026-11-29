'use client';
import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
export function ApproveSummary({ meetingId }: { meetingId: string }) {
  const [busy,setBusy]=useState(false); const [locked,setLocked]=useState(false); const [error,setError]=useState('');
  async function approve(){setBusy(true);setError('');try{const response=await fetch(`/api/meetings/${meetingId}/review`,{method:'POST'});const result=await response.json();if(!response.ok)throw new Error(result.error||'Validation impossible.');setLocked(true);document.getElementById('synthese')?.classList.add('bc-locked');const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;setTimeout(()=>location.reload(),calm?200:1100);return;}catch(e){setError(e instanceof Error?e.message:'Erreur inattendue.');setBusy(false);}}
  if(locked)return <div role="status" className="bc-lock-msg mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><span className="bc-lock-check"><BadgeCheck size={18}/></span><p className="text-sm font-semibold text-emerald-800">Synthèse validée. Elle est verrouillée pour la diffusion.</p></div>;
  return <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">Relisez la transcription, les décisions et les actions avant diffusion.</p><button className="btn mt-3" disabled={busy} onClick={approve}><BadgeCheck size={17}/>{busy?'Validation…':'J’ai vérifié et je valide la synthèse'}</button>{error&&<p className="mt-2 text-sm text-red-700">{error}</p>}</div>;
}
