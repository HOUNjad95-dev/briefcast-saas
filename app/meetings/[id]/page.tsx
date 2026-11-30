import Link from 'next/link';
import { Illu } from '@/components/illu';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileText, Lightbulb } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { MeetingActions } from '@/components/meeting-actions';
import { ShareMeeting } from '@/components/share-meeting';
import { ReprocessMeeting } from '@/components/reprocess-meeting';
import { ApproveSummary } from '@/components/approve-summary';
import { whatsappConfigured } from '@/lib/notifications';
import { isDemo } from '@/lib/demo';
import { Stepper, meetingStep } from '@/components/stepper';
import { StepPill } from '@/components/step-pill';
import { MeetingTabs } from '@/components/meeting-tabs';
import { RunSteps } from '@/components/run-steps';
import { Planning } from '@/components/planning';
import { DeleteMeeting } from '@/components/delete-meeting';
import { ExportMeeting } from '@/components/export-meeting';
export default async function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, user } = await requireUser(); const { id } = await params;
  const { data: meeting } = await supabase.from('meetings').select('*').eq('id', id).eq('user_id', user.id).single();
  if (!meeting) notFound();
  const decisions = Array.isArray(meeting.decisions) ? meeting.decisions as string[] : [];
  const keyPoints = Array.isArray(meeting.key_points) ? meeting.key_points as string[] : [];
  const actions = Array.isArray(meeting.actions) ? meeting.actions as { task: string; owner?: string | null; due_date?: string | null; status?: 'todo'|'in_progress'|'done' }[] : [];
  const { data: deliveries } = await supabase.from('meeting_deliveries').select('id,channel,recipient,provider,status,created_at').eq('meeting_id', id).order('created_at', { ascending: false });
  const history = deliveries ?? [];
  const step = meetingStep(meeting, history.length > 0, actions.length > 0 && actions.every(a => a.status === 'done'));
  const events: { at: string; label: string }[] = [{ at: meeting.created_at, label: 'Enregistrement importé' }];
  if (meeting.processed_at) events.push({ at: meeting.processed_at, label: 'Synthèse générée' });
  if (meeting.reviewed_at) events.push({ at: meeting.reviewed_at, label: 'Synthèse validée par un humain' });
  for (const d of history) events.push({ at: d.created_at, label: `Diffusion ${d.channel === 'whatsapp' ? 'WhatsApp' : d.channel === 'email' ? 'e-mail' : d.channel} · ${d.recipient}${d.status === 'failed' ? ' (échec)' : ''}` });
  events.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  return <main className="page-in mx-auto min-h-screen max-w-5xl px-5 pb-28 pt-9"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-brand"><ArrowLeft size={16}/> Tableau de bord</Link><header className="mt-7 flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">COMPTE RENDU DE RÉUNION</p><h1 className="mt-2 text-3xl font-black">{meeting.title}</h1><p className="muted mt-2 text-sm">Créée le {new Date(meeting.created_at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })} · Statut : {meeting.status}</p></div><span className={`status status-${meeting.status}`}>{meeting.status==='processed'?'Synthèse prête':meeting.status==='failed'?'Traitement en échec':meeting.status==='processing'?'Traitement en cours':'Importée'}</span></header><Stepper current={step}/><RunSteps m={{ status: meeting.status, transcript: !!meeting.transcript, summary: !!meeting.summary, createdAt: meeting.created_at, processedAt: meeting.processed_at, reviewedAt: meeting.reviewed_at, deliveries: history.length, firstDeliveryAt: history.length ? history[history.length - 1].created_at : null }}/><StepPill current={step} ctx={{ status: meeting.status, validated: !!meeting.reviewed_at, deliveries: history.length, openActions: actions.filter(a => a.status !== 'done').length, totalActions: actions.length }}/>
    {meeting.processing_error&&<div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{meeting.processing_error}<p className="mt-1">Vérifiez les clés API, les formats acceptés et la configuration du stockage.</p><ReprocessMeeting meetingId={meeting.id}/></div>}
    {(meeting.agenda || meeting.objectives || meeting.participants) && <section className="card mt-5 grid gap-4 p-5 sm:grid-cols-3">{meeting.agenda&&<div><p className="eyebrow">ORDRE DU JOUR</p><p className="mt-2 whitespace-pre-wrap text-sm">{meeting.agenda}</p></div>}{meeting.objectives&&<div><p className="eyebrow">OBJECTIFS</p><p className="mt-2 whitespace-pre-wrap text-sm">{meeting.objectives}</p></div>}{meeting.participants&&<div><p className="eyebrow">PARTICIPANTS</p><p className="mt-2 whitespace-pre-wrap text-sm">{meeting.participants}</p></div>}</section>}
    <MeetingTabs sectionTabs={{ synthese: 'synthese', actions: 'actions', echeances: 'echeances' }} tabs={[
      { id: 'synthese', label: 'Synthèse', content: <>
    <section id="synthese" className="card mt-7 scroll-mt-6 p-6"><div className="flex items-center gap-2"><FileText size={19} className="text-brand"/><div className="flex items-center gap-3"><Illu name="resumer" size={52}/><h2 className="text-lg font-black">Synthèse exécutive</h2></div></div><p className="mt-4 whitespace-pre-wrap leading-7 text-zinc-700">{meeting.summary || 'La synthèse apparaîtra ici une fois le traitement terminé.'}</p></section>
    <div className="mt-5 grid gap-5 md:grid-cols-2"><section className="card p-6"><div className="flex items-center gap-2"><CheckCircle2 size={19} className="text-brand"/><div className="flex items-center gap-3"><Illu name="valider" size={52}/><h2 className="text-lg font-black">Décisions</h2></div></div>{decisions.length?<ul className="mt-4 space-y-3">{decisions.map((x,i)=><li key={i} className="flex gap-3 text-sm leading-6"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand"/>{x}</li>)}</ul>:<p className="muted mt-3 text-sm">Aucune décision identifiée.</p>}</section><section className="card p-6"><div className="flex items-center gap-2"><Lightbulb size={19} className="text-brand"/><div className="flex items-center gap-3"><Illu name="resumer" size={52}/><h2 className="text-lg font-black">Points clés</h2></div></div>{keyPoints.length?<ul className="mt-4 space-y-3">{keyPoints.map((x,i)=><li key={i} className="flex gap-3 text-sm leading-6"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-zinc-400"/>{x}</li>)}</ul>:<p className="muted mt-3 text-sm">Aucun point clé identifié.</p>}</section></div>
      </> },
      { id: 'actions', label: 'Actions', content: <>
    <section id="actions" className="card mt-5 scroll-mt-6 p-6"><div className="flex items-center gap-3"><Illu name="planning" size={52}/><h2 className="text-lg font-black">Actions et engagements</h2></div><MeetingActions meetingId={meeting.id} actions={actions}/></section>
      </> },
      { id: 'echeances', label: 'Échéances', content: <section id="echeances" className="card mt-5 scroll-mt-6 p-6"><div className="flex items-center gap-3"><Illu name="planning" size={52}/><h2 className="text-lg font-black">Planning des échéances</h2></div><Planning meetingId={meeting.id} actions={actions}/></section> },
    ]}/>
    <div id="validation" className="scroll-mt-6">{meeting.status==='processed'&&!meeting.reviewed_at&&<ApproveSummary meetingId={meeting.id}/>}
    {meeting.reviewed_at&&<p className="mt-4 text-sm font-semibold text-emerald-700">✓ Synthèse validée le {new Date(meeting.reviewed_at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}</p>}</div>
    {meeting.status==='processed'&&meeting.reviewed_at&&<div id="diffusion" className="mt-5 scroll-mt-6"><ShareMeeting meetingId={meeting.id} email={user.email || ''} notice={{ title: meeting.title, summary: meeting.summary, decisions, actions }} whatsappConnector={whatsappConfigured()} demo={isDemo()}/></div>}
    <section id="historique" className="card mt-5 scroll-mt-6 p-6"><div className="flex items-center gap-3"><Illu name="preparer" size={44}/><h2 className="font-black">Historique</h2></div><ol className="mt-3 space-y-2 border-l-2 border-gold pl-4">{events.map((e,i)=><li key={i} className="text-sm"><span className="font-semibold">{e.label}</span><span className="muted"> · {new Date(e.at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}</span></li>)}</ol></section>
    <section className="card mt-5 p-6"><div className="flex items-center gap-3"><Illu name="enregistrer" size={44}/><h2 className="font-black">Transcription intégrale</h2></div><details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-brand">Afficher / masquer la transcription</summary><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-600">{meeting.transcript || 'Aucune transcription disponible.'}</p></details></section>
    {meeting.status==='processed'&&meeting.reviewed_at&&<ExportMeeting notice={{ title: meeting.title, summary: meeting.summary, decisions, actions }}/>}
    <section className="card mt-5 p-5" aria-labelledby="consent-title"><div className="flex items-center gap-3"><Illu name="consentement" size={52}/><h2 id="consent-title" className="font-bold">Consentement des participants</h2></div><p className="mt-2 text-sm">{meeting.consent_confirmed_at ? `Confirmé par l’organisateur le ${new Date(meeting.consent_confirmed_at).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' })} : participants informés, accord de chacun.` : 'Aucune confirmation enregistrée pour cette réunion.'}</p><p className="muted mt-1 text-xs">Participants saisis : {meeting.participants || 'non renseignés'}. Cette trace ne remplace pas le consentement de chaque personne.</p></section>
    <DeleteMeeting meetingId={meeting.id}/>
    <p className="muted mt-5 text-xs">La synthèse et les actions générées par IA doivent être relues et validées par un participant avant diffusion ou utilisation comme compte rendu officiel.</p></main>;
}
