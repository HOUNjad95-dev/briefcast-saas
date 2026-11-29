'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type VT = { startViewTransition?: (cb: () => void) => { finished?: Promise<unknown>; ready?: Promise<unknown> } };

// Barre flottante unique qui passe d'une pastille à une grande barre : taille, rayon, couleur et ombre
// s'animent ensemble (~350 ms, courbe (0.2,0,0,1)). Méthode : View Transitions API quand le navigateur
// la gère, sinon transitions CSS. Aucune animation avec prefers-reduced-motion.
export function useMorph() {
  const [calm, setCalm] = useState(false);
  const [vt, setVt] = useState(false);
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    setCalm(q.matches);
    setVt(typeof (document as VT).startViewTransition === 'function');
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    const on = () => setCalm(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  function morph(update: () => void) {
    const d = document as VT;
    if (!calm && vt && d.startViewTransition) { const t = d.startViewTransition(() => { flushSync(update); }); t?.ready?.catch(() => {}); t?.finished?.catch(() => {}); }
    else update();
  }
  return { calm, vt, fine, morph };
}

export function MorphBar({ open, collapsed, expanded, collapsedClass, expandedClass, maxOpen = 460, maxClosed = 240, calm, vt, label, onExpand, onCollapse, onHover, tone }: {
  open: boolean; collapsed: ReactNode; expanded: ReactNode; collapsedClass: string; expandedClass: string; maxOpen?: number; maxClosed?: number; calm: boolean; vt: boolean; label: string;
  onExpand?: () => void; onCollapse?: () => void; onHover?: (inside: boolean) => void; tone?: string;
}) {
  const css = '.35s cubic-bezier(.2,0,0,1)';
  const transition = calm || vt ? 'none' : `max-width ${css}, border-radius ${css}, background-color ${css}, box-shadow ${css}`;
  const start = useRef<{ y: number; x: number } | null>(null);
  const [press, setPress] = useState(false);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 print:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div data-open={open} data-tone={tone} data-morph={vt ? 'vt' : 'css'} role="region" aria-label={label}
        onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); onCollapse?.(); } }}
        onPointerDown={e => { start.current = { y: e.clientY, x: e.clientX }; setPress(true); }}
        onPointerUp={e => {
          setPress(false);
          const s = start.current; start.current = null; if (!s) return;
          const dy = e.clientY - s.y; const dx = Math.abs(e.clientX - s.x);
          if (Math.abs(dy) > 36 && dx < 60) { if (dy > 0 && open) onCollapse?.(); else if (dy < 0 && !open) onExpand?.(); }
        }}
        onPointerCancel={() => { setPress(false); start.current = null; }}
        onPointerEnter={e => { if (e.pointerType === 'mouse') onHover?.(true); }}
        onPointerLeave={e => { setPress(false); if (e.pointerType === 'mouse') onHover?.(false); }}
        className={`morph pointer-events-auto flex flex-col justify-center overflow-hidden text-white ${open ? `${expandedClass} shadow-2xl` : `${collapsedClass} shadow-md`} ${press && !calm ? 'scale-[.985]' : ''}`}
        style={{ transition: transition === 'none' ? (calm ? 'none' : 'transform .15s') : `${transition}, transform .15s`, maxWidth: open ? maxOpen : maxClosed, width: '100%', touchAction: 'pan-x' }}>
        {open && <span aria-hidden className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-white/30" />}
        <div key={open ? 'open' : 'closed'} className="morph-content flex w-full items-center">{open ? expanded : collapsed}</div>
      </div>
    </div>
  );
}

// Niveau sonore réel du micro (AnalyserNode), 0 à 1.
export function useMicLevel(stream: MediaStream | null, active: boolean) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!stream || !active) { setLevel(0); return; }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC(); const src = ctx.createMediaStreamSource(stream); const an = ctx.createAnalyser(); an.fftSize = 256; src.connect(an);
    const buf = new Uint8Array(an.frequencyBinCount); let raf = 0; let last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick); if (t - last < 90) return; last = t;
      an.getByteTimeDomainData(buf); let peak = 0; for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
      setLevel(Math.min(1, peak / 64));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); src.disconnect(); ctx.close().catch(() => undefined); };
  }, [stream, active]);
  return level;
}
