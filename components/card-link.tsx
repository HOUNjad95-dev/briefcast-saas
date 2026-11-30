'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, type ReactNode, type MouseEvent } from 'react';

type VT = { startViewTransition?: (cb: () => Promise<void> | void) => { finished?: Promise<unknown>; ready?: Promise<unknown> } };

// La carte d'un compte rendu part de sa place et s'agrandit en 0,4 s (sans rebond) ; au retour, elle se replie.
// Technique : View Transitions API (nom partagé "mcard"). Mouvement réduit : simple fondu. Sans l'API : navigation normale.
function waitFor(path: string): Promise<void> {
  return new Promise(resolve => {
    const t0 = Date.now();
    const tick = () => {
      if (location.pathname === path || Date.now() - t0 > 2500) setTimeout(resolve, 60);
      else setTimeout(tick, 16);
    };
    tick();
  });
}

export function goWithTransition(router: ReturnType<typeof useRouter>, href: string, el?: HTMLElement | null, onDone?: () => void) {
  const d = document as unknown as VT;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof d.startViewTransition !== 'function') { router.push(href); return; }
  if (el && !calm) el.style.viewTransitionName = 'mcard';
  const t = d.startViewTransition(async () => { router.push(href); await waitFor(href.split('?')[0]); });
  const clear = () => { if (el) el.style.viewTransitionName = ''; onDone?.(); };
  t?.finished?.then(clear, clear); t?.ready?.catch(() => {});
}

export function CardLink({ id, href, className, children }: { id: string; href: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem('bc-back') === id && ref.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ref.current.style.viewTransitionName = 'mcard';
        const el = ref.current;
        setTimeout(() => { el.style.viewTransitionName = ''; sessionStorage.removeItem('bc-back'); }, 900);
      }
    } catch {}
  }, [id]);
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    try { sessionStorage.setItem('bc-back', id); } catch {}
    goWithTransition(router, href, ref.current);
  }
  return <Link ref={ref} href={href} className={className} onClick={onClick}>{children}</Link>;
}

export function BackLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goWithTransition(router, href, null);
  }
  return <Link href={href} className={className} onClick={onClick}>{children}</Link>;
}
