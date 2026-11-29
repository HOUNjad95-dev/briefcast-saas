import type { Metadata } from 'next';
import { LegalPage, H, CONTACT } from '@/components/legal';
export const metadata: Metadata = { title: 'Politique de confidentialité · BriefCast (démonstration)' };
const L = ({ children }: { children: React.ReactNode }) => <li>{children}</li>;
export default function Page() {
  return <LegalPage title="Politique de confidentialité" intro="Ce que la démonstration BriefCast collecte réellement, pourquoi, où cela va, combien de temps, et comment exercer vos droits. Droit français et européen (RGPD) et droit du Bénin.">
    <section><H>1. Responsable du traitement</H><p>Kevin HOUNSINOU, personne physique, éditeur de la démonstration (voir Mentions légales). Contact unique : <a className="font-bold text-brand underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>. Il n’a pas désigné de délégué à la protection des données.</p></section>
    <section><H>2. Données réellement traitées</H><ul className="mt-2 list-disc space-y-1 pl-5">
      <L><b>Visite du site :</b> l’hébergeur enregistre des journaux techniques (adresse IP, date, page demandée, navigateur) pour faire fonctionner et sécuriser le service. Le site lui-même ne lit pas ces journaux et ne les exploite pas.</L>
      <L><b>Connexion :</b> l’adresse e-mail et le mot de passe affichés sur la page de connexion sont ceux du compte fictif. Un cookie de session est déposé (voir Cookies). Aucune inscription réelle n’existe dans la démonstration.</L>
      <L><b>Réunion saisie :</b> titre, ordre du jour, objectifs, noms des participants, et un fichier audio ou vidéo, ou un enregistrement fait avec le micro de votre navigateur (le navigateur demande votre autorisation, et rien n’est enregistré avant votre clic). Une case à cocher confirme que vous avez prévenu les participants.</L>
      <L><b>Résultat :</b> transcription, résumé, décisions, points clés, actions (responsable, échéance, statut) et date de validation. Dans la démonstration, ces textes sont simulés et portent la mention [DÉMO] : ils ne sont pas tirés de votre audio.</L>
      <L><b>Diffusion :</b> pour chaque envoi préparé, le canal (WhatsApp ou e-mail), le destinataire que vous tapez (numéro ou adresse), l’état et la date. La démonstration n’envoie rien toute seule : les boutons WhatsApp et e-mail ouvrent votre propre application, et vous validez l’envoi vous-même.</L>
      <L><b>Lien de partage :</b> un lien secret donne accès au seul compte rendu validé, jamais à la transcription. Il peut être révoqué par son auteur. Cette page n’est pas indexée par les moteurs de recherche.</L>
    </ul>
    <p className="mt-3">Nous ne collectons pas : données de paiement, localisation, contacts de votre téléphone, publicité, statistiques de visite. Pas de décision automatisée ni de profilage.</p>
    <p className="mt-2"><b>Ne saisissez aucune donnée réelle ou sensible dans cette démonstration.</b> Elle est faite pour des exemples fictifs.</p></section>
    <section><H>3. Pourquoi (finalités) et base légale</H><ul className="mt-2 list-disc space-y-1 pl-5">
      <L>Faire fonctionner la démonstration que vous demandez (connexion, résumé simulé, validation, partage) : exécution du service demandé, RGPD art. 6.1.b ; en droit béninois, finalité déterminée et légitime du code du numérique.</L>
      <L>Sécurité et bon fonctionnement du site : intérêt légitime, RGPD art. 6.1.f.</L>
      <L>Réponse à vos demandes par e-mail : intérêt légitime, art. 6.1.f.</L>
      <L>Aucune donnée n’est vendue, louée ni utilisée pour la publicité ou pour entraîner une IA.</L>
    </ul></section>
    <section><H>4. Qui reçoit les données</H><p>Seulement l’hébergeur technique : Render Services, Inc. (États-Unis), qui fait tourner le site, avec un réseau de diffusion Cloudflare placé devant. Il agit comme sous-traitant. Personne d’autre n’a accès aux données de la démonstration. Dans la démonstration, aucune IA externe, aucun service d’e-mail ou de SMS n’est appelé.</p></section>
    <section><H>5. Transferts hors Union européenne et hors Bénin</H><p>L’hébergeur est établi aux États-Unis et traite surtout les données là-bas. Render indique s’appuyer sur le Data Privacy Framework UE-États-Unis et sur des clauses contractuelles types dans son accord de traitement. Voir https://render.com/privacy. Pour les visiteurs du Bénin, le code du numérique encadre aussi les transferts hors du pays ; ce point est à confirmer par un juriste.</p></section>
    <section><H>6. Durée de conservation</H><p>Les données de la démonstration restent seulement dans la mémoire du serveur : elles sont effacées à chaque redémarrage, ce qui arrive au moins après une période d’inactivité sur l’hébergement gratuit. Le cookie dure 8 heures. Les journaux techniques de l’hébergeur suivent sa propre durée. Aucun enregistrement n’est écrit sur un disque durable par le site.</p></section>
    <section><H>7. Vos droits</H><p>Vous pouvez demander l’accès, la rectification, l’effacement, la limitation, l’opposition et la portabilité de vos données, et retirer un consentement, en écrivant à {CONTACT}. Réponse sous un mois. Une copie de pièce d’identité n’est demandée qu’en cas de doute réel. En France : RGPD art. 15 à 22. Au Bénin : droits d’accès, d’opposition, de rectification et de suppression du code du numérique (loi n° 2017-20, modifiée par la loi n° 2020-35).</p>
    <p className="mt-2">Réclamation possible auprès de la CNIL (France, https://www.cnil.fr) ou de l’Autorité de protection des données personnelles du Bénin (APDP, contact@apdp.bj).</p></section>
    <section><H>8. Enregistrer une réunion : votre devoir envers les participants</H><p>Si vous utilisez le vrai produit, vous devez prévenir les personnes enregistrées, leur dire à quoi servira l’enregistrement et obtenir leur accord quand la loi l’exige. La case de confirmation du formulaire vous le rappelle. Une voix et des propos de tiers sont des données personnelles.</p></section>
    <section><H>8 bis. Mineurs</H><p>La démonstration s’adresse à des adultes. Elle ne demande pas l’âge. Ne l’utilisez pas pour un enfant sans l’accord de ses responsables.</p></section>
    <section><H>9. Sécurité</H><p>Connexion chiffrée (HTTPS), cookie HttpOnly et SameSite, liens de partage secrets et révocables, transcription jamais partagée, validation humaine avant toute diffusion, pas d’envoi automatique. Aucune mesure n’est absolue : en cas de violation touchant des données personnelles, les autorités et les personnes concernées seraient informées dans les cas et délais prévus par la loi.</p></section>
    <section><H>10. Version complète (non active ici)</H><p>Une installation réelle utiliserait d’autres prestataires selon sa configuration (base et audio privé chez Supabase, résumé par Cloudflare Workers AI, envoi d’e-mail par Resend, SMS ou WhatsApp par Twilio). Ils ne sont pas actifs dans cette démonstration. Avant toute mise en service avec de vraies données, cette page doit être refaite avec les durées, les bases légales et les transferts exacts.</p></section>
    <section><H>11. À faire valider par un juriste</H><ul className="mt-2 list-disc space-y-1 pl-5">
      <L>Nom du responsable et de l’éditeur (Kevin HOUNSINOU retenu comme dans les autres sites ; l’application appartient à Jaden Hounsinou).</L>
      <L>Base légale pour l’audio de tiers et information des participants (France et Bénin).</L>
      <L>Mécanisme de transfert vers les États-Unis, y compris le droit béninois.</L>
      <L>Déclaration ou autorisation auprès de l’APDP (code du numérique, art. 405 et 407) et obligation éventuelle de DPO.</L>
      <L>Durées de conservation d’une version réelle, et coordonnées de l’hébergeur à compléter.</L>
    </ul></section>
  </LegalPage>;
}
