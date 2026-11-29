'use client';
import { useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { STEPS } from '@/components/stepper';
import { MorphBar, useMorph } from '@/components/morph-bar';

const TARGETS = ['top', 'synthese', 'validation', 'historique'];

// Pastille d'étape : réduite, elle affiche l'étape en cours ; dépliée, elle devient la barre des 4 étapes.
export function StepPill({ current }: { current: number }) {
  const [open, setOpen] = useState(false);
  const { calm, vt, morph } = useMorph();
  function go(i: number) {
    const el = TARGETS[i] === 'top' ? null : document.getElementById(TARGETS[i]);
    if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    morph(() => setOpen(false));
  }
  const shown = Math.min(current, STEPS.length - 1);
  const expanded = (
    <div className="flex w-full items-center justify-between gap-1 p-2" role="group" aria-label="Aller à une étape">
      {STEPS.map((label, i) => (
        <button key={label} type="button" onClick={() => go(i)} aria-current={i === shown ? 'step' : undefined}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-bold sm:flex-row sm:justify-center sm:gap-2 sm:text-xs ${i === shown ? 'bg-gold text-brand' : 'text-white/90 hover:bg-white/10'}`}>
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[10px]">{i < current ? <Check size={11} /> : i + 1}</span>
          {label}
        </button>
      ))}
      <button type="button" onClick={() => morph(() => setOpen(false))} aria-label="Réduire" className="rounded-full p-2 hover:bg-white/10"><ChevronUp size={16} className="rotate-180" /></button>
    </div>
  );
  const collapsed = (
    <button type="button" onClick={() => morph(() => setOpen(true))} aria-expanded={false} aria-label="Afficher les étapes" className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold">
      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gold" />
      <span className="min-w-0 flex-1 truncate text-left">Étape {shown + 1}/4 · {STEPS[shown]}</span>
      <ChevronUp size={16} />
    </button>
  );
  return <MorphBar open={open} collapsed={collapsed} expanded={expanded} collapsedClass="step-pill rounded-full bg-brand" expandedClass="step-pill rounded-3xl bg-[#0a3a24]" calm={calm} vt={vt} label="Étapes du compte rendu" />;
}
