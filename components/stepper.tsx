import { BadgeCheck, Check, ListChecks, Sparkles, UploadCloud } from 'lucide-react';

const ICONS = [UploadCloud, Sparkles, BadgeCheck, ListChecks];
export const STEPS = ['Importer', 'Résumer', 'Valider', 'Suivre'] as const;

// current : index (0-3) de l'étape en cours ; 4 = tout est terminé.
export function Stepper({ current }: { current: number }) {
  return (
    <nav aria-label="Étapes du compte rendu" className="mt-6">
      <ol className="flex items-center gap-2">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current; const Ic = ICONS[i];
          return (
            <li key={label} className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2" aria-current={active ? 'step' : undefined}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black ${done ? 'bc-pop border-brand bg-brand text-white' : active ? 'bc-ring border-gold bg-gold text-brand' : 'border-zinc-300 bg-white text-zinc-400'}`}>
                {done ? <Check size={16} aria-label="terminée" /> : i + 1}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-bold sm:text-sm ${done || active ? 'text-brand' : 'text-zinc-400'}`}><Ic size={14} aria-hidden="true" className="hidden sm:block"/>{label}</span>
              {i < STEPS.length - 1 && <span className={`hidden h-0.5 flex-1 rounded sm:block ${done ? 'bg-brand' : 'bg-zinc-200'}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function meetingStep(m: { status: string; reviewed_at?: string | null }, shared: boolean, allDone: boolean): number {
  if (m.status !== 'processed') return 1;
  if (!m.reviewed_at) return 2;
  return shared && allDone ? 4 : 3;
}
