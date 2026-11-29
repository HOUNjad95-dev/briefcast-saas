import type { Metadata } from 'next';
import { LegalPage, H, Contact } from '@/components/legal';
export const metadata: Metadata = { title: 'Cookies · BriefCast (démonstration)' };
export default function Page() {
  return <LegalPage title="Cookies et traceurs" intro="Cette démonstration utilise un seul cookie, strictement nécessaire. Il n’y a donc pas de bandeau de consentement.">
    <section><H>Le seul cookie déposé</H>
      <dl className="mt-3 space-y-2 text-sm"><div><dt className="inline font-bold">Nom : </dt><dd className="inline font-mono">briefcast_demo</dd></div><div><dt className="inline font-bold">Rôle : </dt><dd className="inline">garder votre session de démonstration ouverte après la connexion avec le compte fictif.</dd></div><div><dt className="inline font-bold">Durée : </dt><dd className="inline">8 heures.</dd></div><div><dt className="inline font-bold">Caractéristiques : </dt><dd className="inline">cookie du site lui-même, illisible par les scripts de la page (HttpOnly), envoyé seulement au même site (SameSite Lax). Il ne contient ni nom ni e-mail.</dd></div></dl>
      <p className="mt-3">Il n’est déposé qu’au moment où vous cliquez sur « Se connecter ». Sans connexion, aucun cookie n’est déposé par le site.</p></section>
    <section><H>Pourquoi il n’y a pas de bandeau</H><p>Ce cookie sert uniquement à fournir le service que vous demandez (rester connecté). En droit français (article 82 de la loi Informatique et Libertés) et selon les lignes directrices de la CNIL, un traceur strictement nécessaire à l’authentification est exempté de consentement. Le code du numérique du Bénin (loi n° 2017-20 modifiée par la loi n° 2020-35) pose les principes d’information et de loyauté : cette page vous informe, et il ne sert à rien d’autre.</p></section>
    <section><H>Ce que le site ne fait pas</H><ul className="list-disc space-y-1 pl-5"><li>Pas de mesure d’audience, pas de statistiques de visite.</li><li>Pas de publicité, pas de pixel de suivi, pas de réseau social intégré.</li><li>Pas de police, de script ni d’image chargés depuis un autre site : les pages n’appellent aucun domaine externe pour s’afficher.</li><li>Pas d’identifiant publicitaire, pas de profilage.</li></ul></section>
    <section><H>Votre navigateur</H><p>Vous pouvez supprimer le cookie à tout moment dans les réglages de votre navigateur, ou en cliquant sur « Déconnexion ». La démonstration reste utilisable : vous devrez simplement vous reconnecter.</p></section>
    <section><H>Si cela change</H><p>Si une mesure d’audience ou un autre traceur non nécessaire était ajouté un jour, il ne serait activé qu’après votre accord, avec un bouton pour le retirer, et cette page serait mise à jour avant.</p></section>
    <section><H>Version complète avec comptes (non active ici)</H><p>Une installation complète utiliserait les cookies de connexion du service d’authentification choisi (Supabase dans le code actuel). Ils seraient eux aussi strictement nécessaires. Ils doivent être listés et validés avant toute mise en service réelle.</p></section>
    <section><H>Contact</H><p><Contact /></p></section>
  </LegalPage>;
}
