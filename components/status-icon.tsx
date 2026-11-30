import { AlertTriangle, BadgeCheck, Loader, UploadCloud } from 'lucide-react';
// Petit pictogramme de statut, décoratif (le texte du statut reste affiché à côté).
export function StatusIcon({ status }: { status: string }) {
  const p = { size: 12, 'aria-hidden': true, className: 'mr-1 inline-block align-[-1px]' } as const;
  if (status === 'processed') return <BadgeCheck {...p}/>;
  if (status === 'failed') return <AlertTriangle {...p}/>;
  if (status === 'processing') return <Loader {...p} className="bc-spin mr-1 inline-block align-[-1px]"/>;
  return <UploadCloud {...p}/>;
}
