'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type VT = { startViewTransition?: (cb: () => void) => unknown };

// Barre flottante unique qui passe d'une pastille à une grande barre : taille, rayon, couleur et ombre
// s'animent ensemble (~350 ms, courbe (0.2,0,0,1)). Méthode : View Transitions API quand le navigateur
// la gère, sinon transitions CSS. Aucune animation avec prefers-reduced-motion.
export function useMorph() {
  const [calm, setCalm] = useState(false);
  const [vt, setVt] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    setCalm(q.matches);
    setVt(typeof (document as VT).startViewTransition === 'function');
    const on = () => setCalm(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  function morph(update: () => void) {
    const d = document as VT;
    if (!calm && vt && d.startViewTransition) d.startViewTransition(() => { flushSync(update); });
    else update();
  }
  return { calm, vt, morph };
}

export function MorphBar({ open, collapsed, expanded, collapsedClass, expandedClass, maxOpen = 460, maxClosed = 240, calm, vt, label }: {
  open: boolean; collapsed: ReactNode; expanded: ReactNode; collapsedClass: string; expandedClass: string; maxOpen?: number; maxClosed?: number; calm: boolean; vt: boolean; label: string;
}) {
  const css = '.35s cubic-bezier(.2,0,0,1)';
  const transition = calm || vt ? 'none' : `max-width ${css}, border-radius ${css}, background-color ${css}, box-shadow ${css}`;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 print:hidden">
      <div data-open={open} data-morph={vt ? 'vt' : 'css'} role="region" aria-label={label}
        className={`morph pointer-events-auto flex items-center overflow-hidden text-white ${open ? `${expandedClass} shadow-2xl` : `${collapsedClass} shadow-md`}`}
        style={{ transition, maxWidth: open ? maxOpen : maxClosed, width: '100%' }}>
        <div key={open ? 'open' : 'closed'} className="morph-content flex w-full items-center">{open ? expanded : collapsed}</div>
      </div>
    </div>
  );
}
