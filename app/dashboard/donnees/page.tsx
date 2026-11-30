import Link from 'next/link';
import { Illu } from '@/components/illu';
import { requireUser } from '@/lib/auth';
import { DataControls } from '@/components/data-controls';
import { Contact } from '@/components/legal';
import { lastTerms } from '@/lib/demo';
import { TERMS_VERSION } from '@/lib/terms';
export const dynamic = 'force-dynamic';
export default async function Donnees() {
  const { user } = await requireUser(); const terms = lastTerms();
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <Link href="/dashboard" className="text-sm font-bold text-brand">← Tableau de bord</Link>
    <h1 className="mt-5 text-3xl font-black">Confidentialité et mes données</h1>
    <p className="muted mt-2 text-sm">Compte : {user.email}</p>
    <section className="card mt-6 p-6 text-sm leading-7"><div className="flex items-center gap-3"><Illu name="donnees" size={52}/><h2 className="font-bold">Ce qui est conservé</h2></div><p className="mt-2">Vos réunions (titre, ordre du jour, participants, transcription, synthèse, décisions, actions), les fichiers audio importés ou enregistrés, l’historique de diffusion (canal, destinataire, date) et les liens de partage. Dans la démonstration, tout reste en mémoire du serveur et disparaît au redémarrage.</p>
      <p className="mt-2">Détails : <Link className="font-bold text-brand underline" href="/privacy">politique de confidentialité</Link>, <Link className="font-bold text-brand underline" href="/cookies">cookies</Link>. Autres demandes (rectification, opposition, suppression du compte lui-même) : <Contact />.</p></section>
    <section className="card mt-5 p-6 text-sm leading-7"><div className="flex items-center gap-3"><Illu name="securite" size={52}/><h2 className="font-bold">Conditions d’utilisation</h2></div><p className="mt-2">{terms ? `Acceptées le ${new Date(terms.at).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' })}, version du ${terms.version}.` : `Version en vigueur : ${TERMS_VERSION}.`} Seules la date et la version sont gardées, pas votre identité. L’acceptation est redemandée si le texte change.</p></section>
    <section className="card mt-5 p-6"><div className="flex items-center gap-3"><Illu name="consentement" size={52}/><h2 className="font-bold">Vos droits en un clic</h2></div><DataControls /></section>
  </main>;
}
