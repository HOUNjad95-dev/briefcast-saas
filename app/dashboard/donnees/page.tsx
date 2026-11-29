import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { DataControls } from '@/components/data-controls';
import { CONTACT } from '@/components/legal';
export const dynamic = 'force-dynamic';
export default async function Donnees() {
  const { user } = await requireUser();
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <Link href="/dashboard" className="text-sm font-bold text-brand">← Tableau de bord</Link>
    <h1 className="mt-5 text-3xl font-black">Confidentialité et mes données</h1>
    <p className="muted mt-2 text-sm">Compte : {user.email}</p>
    <section className="card mt-6 p-6 text-sm leading-7"><h2 className="font-bold">Ce qui est conservé</h2><p className="mt-2">Vos réunions (titre, ordre du jour, participants, transcription, synthèse, décisions, actions), les fichiers audio importés ou enregistrés, l’historique de diffusion (canal, destinataire, date) et les liens de partage. Dans la démonstration, tout reste en mémoire du serveur et disparaît au redémarrage.</p>
      <p className="mt-2">Détails : <Link className="font-bold text-brand underline" href="/privacy">politique de confidentialité</Link>, <Link className="font-bold text-brand underline" href="/cookies">cookies</Link>. Autres demandes (rectification, opposition, suppression du compte lui-même) : <a className="font-bold text-brand underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p></section>
    <section className="card mt-5 p-6"><h2 className="font-bold">Vos droits en un clic</h2><DataControls /></section>
  </main>;
}
