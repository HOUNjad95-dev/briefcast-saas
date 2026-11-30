'use client';
import { Stepper } from '@/components/stepper';
import { Illu } from '@/components/illu';
import { MorphBar, useMorph, useMicLevel } from '@/components/morph-bar';
import Link from 'next/link';
import { LANGUAGES, type LangCode } from '@/lib/languages';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, AudioLines, FileAudio, Mic, ShieldCheck, Square, UploadCloud } from 'lucide-react';
import { createBrowserSupabase } from '@/lib/supabase-browser';
import { ConsentPanel } from '@/components/consent-panel';
export function NewMeetingForm({ demo = false }: { demo?: boolean }) {
  const [title, setTitle] = useState(''); const [agenda, setAgenda] = useState(''); const [objectives, setObjectives] = useState(''); const [participants, setParticipants] = useState('');
  const [file, setFile] = useState<File | null>(null); const [informed, setInformed] = useState(false); const [accepted, setAccepted] = useState(false); const [ai, setAi] = useState(false); const [refused, setRefused] = useState(false); const consent = informed && accepted && ai; const discard = useRef(false);
  const [language, setLanguage] = useState<LangCode>('fr'); const [busy, setBusy] = useState(false); const [recording, setRecording] = useState(false); const [message, setMessage] = useState('');
  const [paused, setPaused] = useState(false); const [elapsed, setElapsed] = useState(0); const [barOpen, setBarOpen] = useState(false); const { calm, vt, fine, morph } = useMorph(); const [mic, setMic] = useState<MediaStream | null>(null); const [recBytes, setRecBytes] = useState(0); const level = useMicLevel(mic, recording && !paused); const hoverT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const LIMIT = 25 * 1024 * 1024; const near = recBytes >= LIMIT * 0.8; const share = Math.min(100, Math.round(recBytes / LIMIT * 100));
  useEffect(() => { if (!recording || paused) return; const t = setInterval(() => setElapsed(v => v + 1), 1000); return () => clearInterval(t); }, [recording, paused]);
  const clock = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  function togglePause() { const r = recorder.current; if (!r) return; if (r.state === 'recording') { r.pause(); setPaused(true); } else if (r.state === 'paused') { r.resume(); setPaused(false); } }
  const recorder = useRef<MediaRecorder | null>(null); const stream = useRef<MediaStream | null>(null); const chunks = useRef<Blob[]>([]);
  async function startRecording() {
    if (!consent) { setMessage('Cochez les trois confirmations de consentement avant de démarrer.'); return; } discard.current = false; setRefused(false);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true }); setMic(stream.current); setRecBytes(0);
      const mime = ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(type => MediaRecorder.isTypeSupported(type)) || '';
      const extension = mime.startsWith('audio/mp4') ? 'm4a' : mime.startsWith('audio/ogg') ? 'ogg' : 'webm';
      recorder.current = mime ? new MediaRecorder(stream.current, { mimeType: mime }) : new MediaRecorder(stream.current); chunks.current = [];
      recorder.current.ondataavailable = event => { if (event.data.size) { chunks.current.push(event.data); const total = chunks.current.reduce((n, c) => n + c.size, 0); setRecBytes(total); if (total >= 24.5 * 1024 * 1024 && recorder.current && recorder.current.state !== 'inactive') { recorder.current.stop(); setMessage('Limite de 25 Mo atteinte : enregistrement arrêté automatiquement.'); } } };
      recorder.current.onstop = () => {
        if (discard.current) { discard.current = false; chunks.current = []; stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; setMic(null); setRecording(false); return; }
        const blob = new Blob(chunks.current, { type: recorder.current?.mimeType || 'audio/webm' });
        const recorded = new File([blob], `briefcast-recording-${Date.now()}.${extension}`, { type: blob.type });
        setFile(recorded); stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; setMic(null); setRecording(false);
      };
      recorder.current.start(1000); setElapsed(0); setPaused(false); setBarOpen(false); setRecording(true); setMessage('Enregistrement en cours. Arrêtez-le à la fin de la réunion.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Accès au microphone impossible.'); }
  }
  function refuse() { discard.current = true; if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop(); setInformed(false); setAccepted(false); setAi(false); setFile(null); setRefused(true); setMessage(''); }
  function stopRecording() { if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop(); }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!file) return; if (!consent) { setMessage('Confirmez que les participants ont été informés avant le traitement.'); return; } setBusy(true); setMessage('Téléversement direct vers le stockage privé…');
    let createdMeetingId: string | null = null;
    try {
      if (file.size < 1 || file.size > 25 * 1024 * 1024) throw new Error('Le fichier doit peser au maximum 25 Mo.');
      const supabase = createBrowserSupabase(demo);
      const extension = (file.name.split('.').pop() || 'audio').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Session expirée. Reconnectez-vous.');
      const audioPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
      if (audioPath.startsWith('undefined/')) throw new Error('Session expirée. Reconnectez-vous.');
      const contentType = file.type.split(';')[0].trim().toLowerCase();
      const { error: uploadError } = await supabase.storage.from('meeting-audio').upload(audioPath, file, { contentType, upsert: false });
      if (uploadError) throw uploadError;
      setMessage('Fichier stocké. Création de la réunion…');
      const created = await fetch('/api/meetings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, agenda, objectives, participants, consent: true, audioPath }) }); const json = await created.json();
      if (!created.ok) { await supabase.storage.from('meeting-audio').remove([audioPath]); throw new Error(json.error || 'Impossible de créer la réunion.'); }
      createdMeetingId = json.id;
      setMessage('Fichier reçu. Transcription et analyse IA en cours…');
      const processed = await fetch(`/api/meetings/${json.id}/process`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language }) });
      if (!processed.ok) { location.href = `/meetings/${json.id}`; return; }
      location.href = `/meetings/${json.id}`;
    } catch (error) {
      if (createdMeetingId) { location.href = `/meetings/${createdMeetingId}`; return; }
      setMessage(error instanceof Error ? error.message : 'Erreur inattendue.'); setBusy(false);
    }
  }
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-10"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-brand"><ArrowLeft size={16}/> Tableau de bord</Link><Stepper current={0}/><div className="mt-7"><p className="eyebrow">PRÉPARER & CAPTURER</p><div className="mt-2 flex items-center gap-4"><Illu name="preparer" size={84}/><h1 className="text-3xl font-black">Préparez votre réunion.</h1></div><p className="muted mt-2">Ajoutez le contexte, enregistrez en direct ou importez un fichier existant.</p></div><form onSubmit={submit} className="card mt-8 space-y-6 p-6"><div><label className="label mt-0" htmlFor="title">Nom de la réunion</label><input id="title" className="field mt-2" required minLength={2} maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Comité de pilotage — Projet Alpha"/></div><div><label className="label mt-0" htmlFor="agenda">Ordre du jour (facultatif)</label><textarea id="agenda" className="field mt-2 min-h-20" maxLength={5000} value={agenda} onChange={e=>setAgenda(e.target.value)} placeholder="Sujets à aborder…"/></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="label mt-0" htmlFor="objectives">Objectifs</label><textarea id="objectives" className="field mt-2 min-h-24" maxLength={3000} value={objectives} onChange={e=>setObjectives(e.target.value)} placeholder="Résultats attendus…"/></div><div><label className="label mt-0" htmlFor="participants">Participants</label><textarea id="participants" className="field mt-2 min-h-24" maxLength={3000} value={participants} onChange={e=>setParticipants(e.target.value)} placeholder="Noms ou rôles (facultatif)…"/></div></div>
    <ConsentPanel informed={informed} accepted={accepted} ai={ai} refused={refused} onInformed={v=>{setInformed(v);if(v)setRefused(false)}} onAccepted={v=>{setAccepted(v);if(v)setRefused(false)}} onAi={v=>{setAi(v);if(v)setRefused(false)}} onRefuse={refuse}/>
    <div className="rounded-2xl border border-zinc-200 p-4"><div className="flex items-center gap-2 font-bold"><Mic size={18} className="text-brand"/> Enregistrement en direct</div><p className="muted mt-1 text-sm">Enregistrez le son capté par le microphone de cet appareil, seulement après avoir coché le consentement ci-dessus. Le navigateur vous demandera aussi d’autoriser le micro. Pour une visioconférence, vérifiez que le son des autres participants est bien capturé.</p><button type="button" className={recording?'secondary-btn mt-4':'btn mt-4'} onClick={recording?stopRecording:startRecording} disabled={busy}>{recording?<><Square size={16}/> Arrêter l’enregistrement</>:<><Mic size={16}/> Démarrer l’enregistrement</>}</button>{recording&&<span className="ml-3 text-sm font-semibold text-brand">● Enregistrement actif</span>}</div>
    <div><div className="flex items-center gap-3"><Illu name="langue" size={48}/><label className="label mt-0" htmlFor="language">Langue parlée dans la réunion</label></div><select id="language" className="field mt-2" value={language} onChange={e=>setLanguage(e.target.value as LangCode)}>{LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.label}</option>)}</select><p className="muted mt-2 text-sm">{LANGUAGES.find(l=>l.code===language)?.note} {language!=='fr'&&'La qualité n’est pas garantie : le texte doit être relu avant validation. '}Dans cette démonstration, la transcription est simulée et l’audio n’est envoyé à personne. Dans une version branchée, l’audio est envoyé au prestataire de la langue choisie (Cloudflare ou Hugging Face, États-Unis).</p></div>
    <div><div className="flex items-center gap-3"><Illu name="import" size={48}/><label className="label mt-0" htmlFor="audio">Ou importer un enregistrement</label></div><label htmlFor="audio" className="mt-2 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 px-5 py-8 text-center transition hover:border-yellow-600"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-brand"><UploadCloud/></div><span className="mt-3 font-bold">Choisir un fichier audio</span><span className="muted mt-1 text-sm">MP3, WAV, M4A, WEBM, MP4, OGG · 25 Mo max.</span><input id="audio" className="sr-only" type="file" accept="audio/mpeg,audio/mp3,audio/mp4,audio/wav,audio/x-wav,audio/webm,audio/ogg,audio/aac,audio/flac,video/mp4,video/webm" onChange={e=>setFile(e.target.files?.[0] || null)}/></label>{file&&<p className="mt-3 flex items-center gap-2 text-sm font-semibold"><FileAudio size={17} className="text-brand"/>{file.name} · {(file.size/1024/1024).toFixed(2)} Mo</p>}</div>
    <div className="rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600"><p className="flex items-center gap-2 font-bold text-zinc-800"><ShieldCheck size={17} className="text-brand"/> Confidentialité et consentement</p><p className="mt-2">Les enregistrements contiennent potentiellement des données personnelles. Vérifiez la base légale, l'information des personnes et les règles de conservation de votre organisation. Les informations saisies et le fichier audio restent liés à votre compte, ne servent qu’à produire la synthèse, et vous pouvez les supprimer dans « Mes données ».</p></div><button className="btn w-full" disabled={busy || recording || !file || !title.trim() || !consent}>{busy?'Traitement en cours…':<><AudioLines size={17}/> Générer la synthèse IA</>}</button>{message&&<p className="rounded-lg bg-zinc-50 p-3 text-sm" role="status">{message}</p>}</form>{recording&&<MorphBar open={barOpen} calm={calm} vt={vt} label="Enregistrement en cours" maxOpen={440} maxClosed={230} tone={near?'warn':paused?'pause':'rec'}
      collapsedClass={`rounded-full ${near?'bg-amber-700':paused?'bg-zinc-700':'bg-[#14151a]'}`} expandedClass="rounded-3xl bg-[#0a3a24]"
      onExpand={()=>morph(()=>setBarOpen(true))} onCollapse={()=>morph(()=>setBarOpen(false))}
      onHover={inside=>{ if(!fine) return; if(hoverT.current) clearTimeout(hoverT.current); if(inside&&!barOpen) hoverT.current=setTimeout(()=>morph(()=>setBarOpen(true)),220); else if(!inside&&barOpen) hoverT.current=setTimeout(()=>morph(()=>setBarOpen(false)),400); }}
      collapsed={<button type="button" onClick={()=>morph(()=>setBarOpen(true))} aria-expanded={false} aria-label={`Enregistrement ${paused?'en pause':'en cours'}, ${clock}. Ouvrir les commandes`} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"><span className={`h-2.5 w-2.5 rounded-full bg-red-500 ${paused?'':'rec-dot'}`}/><span className="tabular-nums">{clock}</span><span className="ml-auto text-xs font-semibold text-white/75" aria-live="polite">{near?`${share} % des 25 Mo`:paused?'En pause':'REC'}</span></button>}
      expanded={<div className="w-full px-2 pb-2 pt-1"><div className="flex items-center gap-2 px-2"><span className={`h-2.5 w-2.5 rounded-full bg-red-500 ${paused?'':'rec-dot'}`}/><span className="text-sm font-bold tabular-nums">{clock}</span><span className="ml-1 flex h-5 items-end gap-0.5" aria-label="Niveau sonore du micro">{[0.15,0.3,0.45,0.6,0.75,0.9].map((t,i)=><span key={i} className="w-1 rounded-sm bg-gold" style={{height:`${level>=t?100:25}%`,opacity:level>=t?1:.35,transition:calm?'none':'height .1s'}}/>)}</span><span className="ml-auto text-xs text-white/75">{paused?'En pause':'Micro actif'}</span></div>
        <div className="mx-2 mt-2" title="Taille estimée"><div className="h-1.5 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full ${near?'bg-amber-400':'bg-gold'}`} style={{width:`${share}%`}}/></div><p className="mt-1 text-[11px] text-white/70">{(recBytes/1024/1024).toFixed(1)} Mo sur 25 Mo{near?' · bientôt la limite, arrêt automatique à 24,5 Mo':''}</p></div>
        <div className="mt-2 flex items-center gap-2"><button type="button" onClick={togglePause} className="flex-1 rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{paused?'Reprendre':'Pause'}</button><button type="button" onClick={stopRecording} className="flex-1 rounded-2xl bg-gold px-3 py-2 text-sm font-bold text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">Arrêter</button><button type="button" onClick={()=>morph(()=>setBarOpen(false))} aria-label="Réduire" className="rounded-full p-2 hover:bg-white/10">×</button></div></div>}/>}
  </main>;
}
