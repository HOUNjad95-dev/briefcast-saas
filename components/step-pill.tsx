'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { STEPS } from '@/components/stepper';
import { MorphBar, useMorph } from '@/components/morph-bar';

const TARGETS = ['top', 'synthese', 'validation', 'actions'];
export type PillContext = { status: string; validated: boolean; deliveries: number; openActions: number; totalActions: number };

// État détaillé de la réunion : texte court de la pastille, détail par étape, action principale.
function describe(c: PillContext, current: number) {
  const done = current >= 4;
  const failed = c.status === 'failed';
  const busy = c.status === 'uploaded' || c.status === 'processing';
  const plural = (n: number) => `${n} action${n > 1 ? 's' : ''}`;
  const details = [
    'Fichier reçu',
    failed ? 'Échec du traitement' : busy ? 'En cours…' : 'Synthèse prête',
    c.validated ? 'Validée' : failed || busy ? 'En attente' : 'À relire',
    c.deliveries ? (c.openActions ? `${plural(c.openActions)} ouverte${c.openActions > 1 ? 's' : ''}` : c.totalActions ? 'Tout est fait' : 'Diffusée') : c.validated ? 'À diffuser' : 'En attente',
  ];
  let short = 'Étape 3/4 · Valider'; let hint = 'Relisez puis validez'; let action: { label: string; id: string } | null = { label: 'Valider', id: 'validation' };
  if (failed) { short = 'Traitement en échec'; hint = 'Relancez le traitement'; action = { label: 'Voir', id: 'top' }; }
  else if (busy) { short = 'Traitement en cours'; hint = 'La synthèse arrive'; action = null; }
  else if (done) { short = 'Tout est terminé'; hint = 'Actions faites et diffusion envoyée'; action = null; }
  else if (c.validated && !c.deliveries) { short = 'Prêt à diffuser'; hint = 'WhatsApp ou e-mail avec lien'; action = { label: 'Diffuser', id: 'diffusion' }; }
  else if (c.validated) { short = `Suivre · ${plural(c.openActions)} ouverte${c.openActions > 1 ? 's' : ''}`; hint = 'Mettez à jour les statuts'; action = { label: 'Actions', id: 'actions' }; }
  return { details, short, hint, action };
}

// Pastille d'étape adaptative : réduite, elle résume l'état réel du compte rendu ; dépliée, elle montre les 4 étapes
// avec leur détail et l'action utile. Survol (souris), toucher, clavier (Entrée, Échap, flèches, 1 à 4) et glisser
// vers le bas pour réduire / vers le haut pour déplier.
export function StepPill({ current, ctx }: { current: number; ctx: PillContext }) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { calm, vt, fine, morph } = useMorph();
  const info = describe(ctx, current);
  const shown = Math.min(current, STEPS.length - 1);
  const set = (v: boolean) => morph(() => setOpen(v));
  function go(i: number) { goId(TARGETS[i]); }
  function goId(id: string) {
    const switching = id === 'actions' || id === 'synthese';
    if (switching) window.dispatchEvent(new CustomEvent('bc-show', { detail: id }));
    const scroll = () => {
      const el = id === 'top' ? null : document.getElementById(id === 'actions' && !document.getElementById('actions') ? 'historique' : id);
      if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    };
    if (switching) setTimeout(scroll, 80); else scroll();
    pinned.current = false; set(false);
  }
  useEffect(() => {
    if (!open) return;
    if (pinned.current) setTimeout(() => (document.querySelector('.morph button[aria-current="step"]') as HTMLButtonElement | null)?.focus(), 30);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { pinned.current = false; morph(() => setOpen(false)); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '4') go(Number(e.key) - 1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const expanded = (
    <div className="w-full px-2 pb-2 pt-1">
      <div className="flex items-stretch justify-between gap-1" role="group" aria-label="Aller à une étape (touches 1 à 4)"
        onKeyDown={e => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const bs = Array.from(e.currentTarget.querySelectorAll('button[data-step]')) as HTMLButtonElement[];
          const i = bs.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
          e.preventDefault(); bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length].focus();
        }}>
        {STEPS.map((label, i) => (
          <button key={label} data-step={i} type="button" onClick={() => go(i)} aria-current={i === shown ? 'step' : undefined} aria-keyshortcuts={String(i + 1)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[11px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${i === shown ? 'bg-gold text-brand' : 'text-white/90 hover:bg-white/10'}`}>
            <span className="flex items-center gap-1"><span className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[9px]">{i < current ? <Check size={10} /> : i + 1}</span>{label}</span>
            <span className={`max-w-full truncate text-[10px] font-medium ${i === shown ? 'text-brand/80' : 'text-white/60'}`}>{info.details[i]}</span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <p className="min-w-0 truncate text-xs text-white/75" aria-live="polite">{info.short} · {info.hint}</p>
        <div className="flex shrink-0 items-center gap-1">
          {info.action && <button type="button" onClick={() => goId(info.action!.id)} className="rounded-full bg-gold px-3 py-1.5 text-xs font-black text-brand">{info.action.label}</button>}
          <button type="button" onClick={() => { pinned.current = false; set(false); }} aria-label="Réduire" className="rounded-full p-1.5 hover:bg-white/10"><ChevronUp size={15} className="rotate-180" /></button>
        </div>
      </div>
    </div>
  );
  const collapsed = (
    <button type="button" onClick={() => { pinned.current = true; set(true); }} aria-expanded={false} aria-label={`${info.short}. Afficher les étapes`} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gold ${ctx.status === 'processing' ? 'rec-dot' : ''}`} />
      <span className="min-w-0 flex-1 truncate text-left" aria-live="polite">{info.short}</span>
      <ChevronUp size={16} />
    </button>
  );
  return <MorphBar open={open} collapsed={collapsed} expanded={expanded} collapsedClass={`step-pill ${current >= 4 ? 'rounded-full bg-emerald-700' : ctx.status === 'failed' ? 'rounded-full bg-red-800' : 'rounded-full bg-brand'}`} expandedClass="step-pill rounded-3xl bg-[#0a3a24]" maxOpen={480} maxClosed={280}
    calm={calm} vt={vt} label="Étapes du compte rendu" tone={current >= 4 ? 'done' : ctx.status === 'failed' ? 'error' : 'step'}
    onExpand={() => { pinned.current = true; set(true); }} onCollapse={() => { pinned.current = false; set(false); }}
    onHover={inside => {
      if (!fine) return;
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
      if (inside && !open) hoverTimer.current = setTimeout(() => set(true), 220);
      else if (!inside && open && !pinned.current) hoverTimer.current = setTimeout(() => set(false), 350);
    }} />;
}
