import type { Metadata } from 'next';
import { LegalPage, H, Contact } from '@/components/legal';
import { TERMS_VERSION } from '@/lib/terms';
export const metadata: Metadata = { title: 'Conditions d’utilisation · BriefCast (démonstration)' };
export default function Page() {
  return <LegalPage title="Conditions d’utilisation" intro={`Règles d’usage de la démonstration gratuite BriefCast. Version du ${TERMS_VERSION}. L’acceptation est demandée à la connexion et redemandée si le texte change.`}>
    <section><H>Objet</H><p>Cette démonstration permet d’essayer BriefCast avec un compte fictif. Elle est gratuite, non commerciale, sans engagement, et peut être modifiée ou arrêtée à tout moment.</p></section>
    <section><H>Usage autorisé</H><p>L’utilisateur s’engage à disposer des droits et autorisations nécessaires pour téléverser, enregistrer, traiter et partager les contenus de réunion. Ne saisissez aucune donnée réelle, confidentielle ou sensible dans la démonstration.</p></section>
    <section><H>Résultats IA</H><p>Dans la démonstration, les textes sont simulés ([DÉMO]). Dans une version complète, les transcriptions, résumés, décisions et actions générés automatiquement peuvent contenir des erreurs ou omissions : une vérification humaine est obligatoire avant toute diffusion ou utilisation officielle.</p></section>
    <section><H>Responsabilité des utilisateurs</H><p>L’utilisateur reste responsable des informations fournies aux participants, des bases légales, des règles de conservation et des destinataires qu’il choisit.</p></section>
    <section><H>Disponibilité et fournisseurs tiers</H><p>L’hébergement gratuit peut se mettre en veille ou redémarrer, ce qui efface les données saisies. Dans une version complète, certaines fonctions dépendraient de services tiers, de leurs quotas et de leurs conditions.</p></section>
    <section><H>Données et cookies</H><p>Voir les pages Confidentialité et Cookies, et les Mentions légales pour l’éditeur et l’hébergeur. Contact : <Contact />.</p></section>
    <section><H>À faire valider par un juriste</H><p>Ces conditions décrivent une démonstration non commerciale. Avant une offre commerciale ou une ouverture au public, il faut des conditions générales validées (droit applicable, limitation de responsabilité, clauses consommateurs).</p></section>
  </LegalPage>;
}
