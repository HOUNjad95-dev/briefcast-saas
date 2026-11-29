'use client';
import { useEffect, useState } from 'react';

export type RunInput = { status: string; transcript: boolean; summary: boolean; createdAt: string; processedAt?: string | null; reviewedAt?: string | null; deliveries: number; firstDeliveryAt?: string | null };
type State = 'wait' | 'run' | 'done' | 'fail';
const hm = (s?: string | null) => (s ? new Date(s).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }) : '');

// Suivi d'étapes (composant "suivi d'étapes" adapté). Les états viennent de l'état réel du compte rendu :
// rien n'est simulé, et aucune étape n'est présentée comme automatique quand elle attend une personne.
export function RunSteps({ m }: { m: RunInput }) {
  const processing = m.status === 'processing', failed = m.status === 'failed', processed = m.status === 'processed';
  const steps: { label: string; note: string; state: State; human?: boolean; time: string }[] = [
    { label: 'Enregistrement importé', note: 'fichier audio ou vidéo reçu', state: 'done', time: hm(m.createdAt) },
    { label: 'Transcription', note: 'texte tiré de l’enregistrement', state: m.transcript || processed ? 'done' : failed ? 'fail' : processing ? 'run' : 'wait', time: m.transcript || processed ? hm(m.processedAt) : '' },
    { label: 'Résumé', note: 'résumé, décisions et actions proposés par l’IA', state: processed && m.summary ? 'done' : failed ? 'fail' : processing ? 'run' : 'wait', time: processed ? hm(m.processedAt) : '' },
    { label: 'Validation humaine', note: 'une personne relit et valide, à la main', state: m.reviewedAt ? 'done' : processed ? 'run' : 'wait', human: true, time: hm(m.reviewedAt) },
    { label: 'Partage', note: 'lien ouvert par vous via WhatsApp ou e-mail, rien n’est envoyé seul', state: m.deliveries > 0 ? 'done' : m.reviewedAt ? 'run' : 'wait', human: true, time: m.deliveries > 0 ? hm(m.firstDeliveryAt) : '' },
  ];
  const done = steps.filter(s => s.state === 'done').length;
  const all = done === steps.length;
  const cur = steps.findIndex(s => s.state === 'run' || s.state === 'fail');
  const waitingHuman = cur >= 0 && steps[cur].human;
  const state = failed ? 'fail' : all ? 'done' : 'run';
  const badge = failed ? 'Échec du traitement' : all ? 'Terminé' : waitingHuman ? 'À vous de jouer' : 'En cours';
  const sub = all ? 'Toutes les étapes sont faites' : failed ? 'Le traitement a échoué' : `Étape ${Math.min(done + 1, steps.length)} sur ${steps.length}${waitingHuman ? ' · action humaine attendue' : ''}`;
  const [w, setW] = useState(0);
  useEffect(() => { const t = requestAnimationFrame(() => setW(done / steps.length * 100)); return () => cancelAnimationFrame(t); }, [done, steps.length]);
  return <section aria-label="Suivi du compte rendu" className="run card mt-6 p-5" data-state={state}>
    <div className="run-head"><div><h2 className="run-title">Suivi du compte rendu</h2><p className="run-sub">{sub}</p></div><span className="badge" role="status">{badge}</span></div>
    <div className="run-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Étapes terminées"><i style={{ width: `${w}%` }}/></div>
    <ul className="steps">{steps.map(s => <li key={s.label} className={`step${s.human && s.state === 'run' ? ' is-human' : ''}`} data-state={s.state}><span className="dot" aria-hidden="true"/><span>{s.label}<small>{s.note}</small></span><span className="time">{s.time}<span className="sr-only">{s.state === 'done' ? ' (terminée)' : s.state === 'run' ? ' (en cours ou à faire maintenant)' : s.state === 'fail' ? ' (en échec)' : ' (en attente)'}</span></span></li>)}</ul>
  </section>;
}
