'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export type TabDef = { id: string; label: string; content: ReactNode };
// Onglets avec pastille qui glisse (taille et position animées) et fondu entre les vues.
// Les vues restent dans la page (masquées) : les liens internes et la barre d'étapes continuent de fonctionner.
export function MeetingTabs({ tabs, sectionTabs }: { tabs: TabDef[]; sectionTabs: Record<string, string> }) {
  const [active, setActive] = useState(tabs[0].id);
  const [anim, setAnim] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const btns = useRef<Record<string, HTMLButtonElement | null>>({});
  const first = useRef(true);
  function place() {
    const b = btns.current[active]; const p = pill.current;
    if (!b || !p) return;
    p.style.width = `${b.offsetWidth}px`; p.style.transform = `translateX(${b.offsetLeft}px)`;
  }
  useLayoutEffect(() => {
    const p = pill.current;
    if (p && first.current) { p.style.transition = 'none'; place(); requestAnimationFrame(() => { if (p) p.style.transition = ''; }); first.current = false; }
    else place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => {
    const on = () => place();
    window.addEventListener('resize', on);
    // la barre d'étapes demande d'afficher la section qui contient sa cible
    const show = (e: Event) => { const t = sectionTabs[(e as CustomEvent<string>).detail]; if (t) { setAnim(true); setActive(t); } };
    window.addEventListener('bc-show', show);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('bc-show', show); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  function key(e: React.KeyboardEvent, i: number) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = tabs[(i + d + tabs.length) % tabs.length];
    setAnim(true); setActive(n.id); btns.current[n.id]?.focus();
  }
  return <div ref={root} className="mt-6">
    <div role="tablist" aria-label="Sections du compte rendu" className="bc-tabs">
      <span ref={pill} className="bc-tabs-pill" aria-hidden="true"/>
      {tabs.map((t, i) => <button key={t.id} ref={el => { btns.current[t.id] = el; }} role="tab" id={`tab-${t.id}`} aria-selected={active === t.id} aria-controls={`panel-${t.id}`} tabIndex={active === t.id ? 0 : -1} className={`bc-tab${active === t.id ? ' is-active' : ''}`} onClick={() => { setAnim(true); setActive(t.id); }} onKeyDown={e => key(e, i)}>{t.label}</button>)}
    </div>
    {tabs.map(t => <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id} className={active === t.id && anim ? 'bc-view-in' : ''}>{t.content}</div>)}
  </div>;
}
