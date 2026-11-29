'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

type Action = { task: string; owner?: string | null; due_date?: string | null; status?: 'todo' | 'in_progress' | 'done' };
const DAY = 36, NAME = 150, BLK = 170, MS = 86400000;
const isoRe = /^\d{4}-\d{2}-\d{2}$/;
const toDay = (s: string) => Math.round(Date.parse(`${s}T00:00:00Z`) / MS);
const toIso = (d: number) => new Date(d * MS).toISOString().slice(0, 10);
const fr = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// Planning des échéances : glisser une action décale son échéance, et celles du même responsable qui viennent
// après la suivent. L'enregistrement est réel (échéances de la réunion). Aucun message n'est envoyé à personne.
export function Planning({ meetingId, actions }: { meetingId: string; actions: Action[] }) {
  const [items, setItems] = useState(actions);
  const [toast, setToast] = useState<{ text: string; undo: () => void } | null>(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState<{ index: number; dx: number; followers: number[] } | null>(null);
  const start = useRef({ x: 0, id: -1 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const placed = useMemo(() => items.map((a, index) => ({ a, index })).filter(x => x.a.due_date && isoRe.test(x.a.due_date)), [items]);
  const unplaced = items.map((a, index) => ({ a, index })).filter(x => !(x.a.due_date && isoRe.test(x.a.due_date)));
  const rows = [...placed].sort((p, q) => (p.a.owner || 'zz').localeCompare(q.a.owner || 'zz') || toDay(p.a.due_date!) - toDay(q.a.due_date!));
  const days = placed.map(x => toDay(x.a.due_date!));
  const min = days.length ? Math.min(...days) - 3 : 0;
  const span = days.length ? Math.max(28, Math.max(...days) - min + 14) : 28;

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function say(text: string, undo: () => void) {
    setToast({ text, undo });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 7000);
  }
  async function save(shifts: { index: number; due_date: string | null }[]) {
    setError('');
    try {
      const r = await fetch(`/api/meetings/${meetingId}/actions`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shifts }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Modification impossible.');
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : 'Modification impossible.'); return false; }
  }
  async function shift(index: number, delta: number) {
    if (!delta) return;
    const base = items[index]; if (!base?.due_date) return;
    const d0 = toDay(base.due_date);
    const followers = placed.filter(x => x.index !== index && (x.a.owner || '') === (base.owner || '') && toDay(x.a.due_date!) >= d0).map(x => x.index);
    const ids = [index, ...followers];
    const before = ids.map(i => ({ index: i, due_date: items[i].due_date as string }));
    const after = before.map(b => ({ index: b.index, due_date: toIso(Math.max(min, toDay(b.due_date) + delta)) }));
    const apply = (list: { index: number; due_date: string }[]) => setItems(cur => cur.map((a, i) => { const f = list.find(x => x.index === i); return f ? { ...a, due_date: f.due_date } : a; }));
    apply(after);
    const ok = await save(after);
    if (!ok) { apply(before); return; }
    const n = Math.abs(delta);
    say(`« ${base.task} » ${delta > 0 ? 'décalée' : 'avancée'} de ${n} jour${n > 1 ? 's' : ''}${followers.length ? ` (+ ${followers.length} autre${followers.length > 1 ? 's' : ''} de ${base.owner || 'À définir'})` : ''}. Échéance enregistrée.`,
      async () => { apply(before); setToast(null); await save(before); });
  }
  function down(e: React.PointerEvent, index: number) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, id: index };
    const base = items[index]; const d0 = toDay(base.due_date!);
    setDrag({ index, dx: 0, followers: placed.filter(x => x.index !== index && (x.a.owner || '') === (base.owner || '') && toDay(x.a.due_date!) >= d0).map(x => x.index) });
  }
  function move(e: React.PointerEvent) {
    if (!drag) return;
    const dx = Math.round((e.clientX - start.current.x) / DAY) * DAY;
    if (dx !== drag.dx) setDrag({ ...drag, dx });
  }
  function up() {
    if (!drag) return;
    const d = drag.dx / DAY; const i = drag.index;
    setDrag(null);
    void shift(i, d);
  }
  function key(e: React.KeyboardEvent, index: number) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); void shift(index, e.shiftKey ? d * 7 : d);
  }

  if (!items.length) return <p className="muted mt-3 text-sm">Aucune action identifiée : rien à planifier.</p>;
  const ticks = Array.from({ length: Math.floor(span / 7) + 1 }, (_, k) => min + k * 7);
  return <div className="mt-4">
    {placed.length ? <div className="bc-tl-scroll"><div className="bc-tl" style={{ width: NAME + span * DAY + BLK }}>
      <div className="bc-tl-axis" style={{ marginLeft: NAME }}>{ticks.map(d => <span key={d} style={{ left: (d - min) * DAY }}>{fr(toIso(d))}</span>)}</div>
      {rows.map(({ a, index }) => {
        const moving = drag && (drag.index === index || drag.followers.includes(index));
        const off = moving ? drag.dx : 0;
        const left = NAME + (toDay(a.due_date!) - min) * DAY;
        return <div key={index} className="bc-tl-row">
          <span className="bc-tl-name" title={a.owner || 'Responsable à définir'}>{a.owner || 'À définir'}</span>
          <div role="slider" tabIndex={0} aria-label={`Échéance de l’action : ${a.task}`} aria-valuetext={`Échéance le ${fr(a.due_date!)}`} aria-valuenow={toDay(a.due_date!)} aria-valuemin={min} aria-valuemax={min + span}
            title={`${a.task} · échéance ${fr(a.due_date!)} · glisser ou flèches ← → (Maj = 7 jours)`}
            className={`bc-tl-blk${a.status === 'done' ? ' soft' : ''}${drag?.index === index ? ' is-dragging' : ''}`}
            style={{ left, width: BLK, transform: off ? `translateX(${off}px)` : undefined, transitionDelay: moving && drag.index !== index ? `${(drag.followers.indexOf(index) + 1) * 0.15}s` : undefined }}
            onPointerDown={e => down(e, index)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} onKeyDown={e => key(e, index)}>
            <span className="bc-tl-date">{fr(a.due_date!)}</span> {a.task}
          </div>
        </div>;
      })}
    </div></div> : <p className="muted text-sm">Aucune action n’a d’échéance datée : rien à placer sur le planning.</p>}
    <p className="muted mt-3 text-xs">Glissez une action (ou ← → au clavier) pour décaler son échéance : les actions du même responsable qui suivent la suivent. L’échéance est enregistrée dans le compte rendu. Aucun message n’est envoyé automatiquement : prévenez les personnes vous-même.</p>
    {unplaced.length > 0 && <div className="mt-4"><p className="eyebrow">SANS ÉCHÉANCE DATÉE (NON PLACÉES)</p><ul className="mt-2 space-y-1 text-sm">{unplaced.map(x => <li key={x.index}>{x.a.task}<span className="muted"> · {x.a.owner || 'Responsable à définir'} · {x.a.due_date || 'échéance à définir'}</span></li>)}</ul></div>}
    {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    <div className={`bc-toast${toast ? ' is-on' : ''}`} role="status" aria-live="polite"><span>{toast?.text}</span>{toast && <button className="bc-toast-undo" onClick={toast.undo}>Annuler</button>}</div>
  </div>;
}
