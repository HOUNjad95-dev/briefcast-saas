import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Compte rendu de réunion', robots: { index: false, follow: false } };

type Action = { task: string; owner?: string | null; due_date?: string | null };
export default async function SharedMeeting({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) notFound();
  const { data: m } = await getSupabaseAdmin().from('meetings').select('title,summary,decisions,key_points,actions,reviewed_at,status').eq('share_token', token).single();
  if (!m || m.status !== 'processed' || !m.reviewed_at) notFound();
  const decisions = Array.isArray(m.decisions) ? m.decisions as string[] : [];
  const actions = Array.isArray(m.actions) ? m.actions as Action[] : [];
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-10"><p className="eyebrow">COMPTE RENDU VALIDÉ</p><h1 className="mt-2 text-3xl font-black">{m.title}</h1><p className="muted mt-2 text-sm">Validé le {new Date(m.reviewed_at).toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' })} · partagé via BriefCast</p>
    <section className="card mt-7 p-6"><h2 className="text-lg font-black">Synthèse</h2><p className="mt-3 whitespace-pre-wrap leading-7 text-zinc-700">{m.summary}</p></section>
    <section className="card mt-5 p-6"><h2 className="text-lg font-black">Décisions</h2>{decisions.length ? <ul className="mt-3 space-y-2 text-sm">{decisions.map((d, i) => <li key={i}>• {d}</li>)}</ul> : <p className="muted mt-2 text-sm">Aucune décision identifiée.</p>}</section>
    <section className="card mt-5 p-6"><h2 className="text-lg font-black">Actions</h2>{actions.length ? <ul className="mt-3 space-y-2 text-sm">{actions.map((a, i) => <li key={i}><b>{a.task}</b><span className="muted"> · {a.owner || 'Responsable à définir'} · {a.due_date || 'échéance à définir'}</span></li>)}</ul> : <p className="muted mt-2 text-sm">Aucune action identifiée.</p>}</section>
    <p className="muted mt-6 text-xs">Ce lien donne accès à ce seul compte rendu. Il peut être révoqué par son auteur. La transcription n’est pas partagée. <a href="/privacy" className="underline">Confidentialité</a> · <a href="/mentions-legales" className="underline">Mentions légales</a></p></main>;
}
