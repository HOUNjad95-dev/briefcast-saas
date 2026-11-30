'use client';
import { ShieldCheck, UserX } from 'lucide-react';
import { Illu } from '@/components/illu';

export const CONSENT_VERSION = '29 novembre 2026';

export function ConsentPanel({ informed, accepted, ai, refused, onInformed, onAccepted, onAi, onRefuse }: { informed: boolean; accepted: boolean; ai: boolean; refused: boolean; onInformed: (v: boolean) => void; onAccepted: (v: boolean) => void; onAi: (v: boolean) => void; onRefuse: () => void }) {
  return <fieldset className="rounded-2xl border border-zinc-200 p-4">
    <legend className="flex items-center gap-2 px-1 font-bold"><ShieldCheck size={18} className="text-brand"/> Votre voix vous appartient</legend>
    <Illu name="consentement" size={84} className="mt-1"/><p className="muted mt-1 text-sm">Votre voix et celle des autres sont des données personnelles. Trois confirmations distinctes, aucune cochée d’avance. Avant tout enregistrement ou import, dites ou envoyez ce message aux participants :</p>
    <blockquote className="mt-3 rounded-xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-700">« Cette réunion va être enregistrée, voix comprise, pour produire un compte rendu écrit. L’audio et le texte ne sont visibles que par l’organisateur, qui peut les supprimer à tout moment. Vous pouvez refuser : dans ce cas nous n’enregistrons pas, ou nous retirons votre partie. Vous pouvez aussi demander la suppression après la réunion. »</blockquote>
    <p className="mt-2 text-xs text-zinc-500">Texte du {CONSENT_VERSION}. Le consentement à donner est celui des personnes enregistrées, pas le vôtre seulement.</p>
    <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={informed} onChange={e => onInformed(e.target.checked)} className="mt-1"/><span>J’ai donné cette information aux participants avant le début.</span></label>
    <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={accepted} onChange={e => onAccepted(e.target.checked)} className="mt-1"/><span>Chaque participant a accepté l’enregistrement de sa voix. Aucun n’a refusé.</span></label>
    <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={ai} onChange={e => onAi(e.target.checked)} className="mt-1"/><span>Les participants savent que l’enregistrement sera transcrit et résumé par un outil automatique (simulé dans cette démonstration).</span></label>
    <button type="button" onClick={onRefuse} className="secondary-btn mt-4"><UserX size={16}/> Un participant refuse</button>
    {refused && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">Refus pris en compte : rien n’est enregistré ni envoyé. N’enregistrez pas cette personne. Vous pouvez prendre des notes à la main, ou recommencer sans elle. Les cases sont décochées : recochez-les seulement quand tout le monde est d’accord.</p>}
    <p className="mt-3 text-xs text-zinc-500">La date et l’heure de votre confirmation sont conservées avec la réunion comme preuve, avec la liste des participants que vous saisissez. Le consentement de chaque personne n’est pas enregistré séparément.</p>
  </fieldset>;
}
