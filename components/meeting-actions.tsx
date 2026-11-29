'use client';
import { useEffect, useRef, useState } from 'react';

type Action = { task: string; owner?: string | null; due_date?: string | null; status?: 'todo'|'in_progress'|'done' };
export function MeetingActions({ meetingId, actions }: { meetingId: string; actions: Action[] }) {
  const [items, setItems] = useState(actions);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ text: string; undo: () => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const LABEL = { todo: 'À faire', in_progress: 'En cours', done: 'Terminée' } as const;
  async function update(index: number, status: Action['status'], silent = false) {
    setError('');
    const previous = items[index]?.status || 'todo';
    const response = await fetch(`/api/meetings/${meetingId}/actions`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ index, status }) });
    const result = await response.json();
    if (!response.ok) return setError(result.error || 'Modification impossible.');
    setItems(current => current.map((item, i) => i === index ? { ...item, status } : item));
    if (silent) { setToast(null); return; }
    setToast({ text: `Action ${index + 1} : « ${LABEL[status || 'todo']} ». Modification enregistrée.`, undo: () => { void update(index, previous, true); } });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 7000);
  }
  if (!items.length) return <p className="muted mt-3 text-sm">Aucune action identifiée dans cette réunion.</p>;
  return <div className="mt-4 space-y-3">{items.map((item, index) => <div key={`${item.task}-${index}`} className="rounded-xl border border-zinc-100 p-3"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><p className="font-semibold">{item.task}</p><p className="muted mt-1 text-xs">Responsable : {item.owner || 'À définir'} · Échéance : {item.due_date || 'À définir'}</p></div><select aria-label={`Statut de l’action ${index+1}`} className="field max-w-40 py-2 text-sm" value={item.status || 'todo'} onChange={e => update(index, e.target.value as Action['status'])}><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminée</option></select></div></div>)}{error && <p className="text-sm text-red-600">{error}</p>}<div className={`bc-toast${toast ? ' is-on' : ''}`} role="status" aria-live="polite"><span>{toast?.text}</span>{toast && <button className="bc-toast-undo" onClick={toast.undo}>Annuler</button>}</div></div>;
}
