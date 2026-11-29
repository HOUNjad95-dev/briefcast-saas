# BriefCast — SaaS copilote IA de réunion

Application Next.js 15 / TypeScript conçue from scratch pour un pilote client. Elle couvre l'import audio/vidéo, la transcription, la synthèse structurée, les décisions, les actions, l'historique et la diffusion multicanale.

> **Statut honnête :** le code applicatif est fourni, mais le service ne peut pas être déclaré « 100 % en production » avant configuration des comptes tiers, exécution du SQL, installation des dépendances, tests sur un environnement réel et validation sécurité/RGPD. Les connecteurs n'envoient rien tant que leurs secrets ne sont pas configurés.

## Stack
- Next.js 15, React 19, TypeScript, Tailwind CSS
- Supabase Auth, PostgreSQL, Storage privé et RLS
- IA gratuite : Cloudflare Workers AI (Whisper pour la transcription, Llama pour la synthèse), niveau gratuit à quota limité ; mode `demo` sans clé
- Resend pour e-mail
- Webhooks entrants Slack et Microsoft Teams
- Déploiement Vercel

## Prérequis
- Node.js 20.9+ (Node 22 LTS recommandé)
- Projet Supabase
- Compte Cloudflare gratuit (Workers AI) pour une vraie synthèse
- Resend et domaine d'expédition vérifié pour les e-mails
- Facultatif : webhook Slack, webhook Teams

## Installation locale

```bash
cp .env.example .env.local
npm install
```

Remplir `.env.local` avec les valeurs réelles. Ne jamais committer `.env.local`, une clé `service_role`, un jeton Cloudflare ou un secret de webhook.

Dans Supabase → SQL Editor, exécuter le fichier `supabase/schema.sql` intégralement. Dans Authentication → URL Configuration, ajouter les URL de redirection :
- Local : `http://localhost:3000/auth/callback`
- Production : `https://VOTRE-DOMAINE/auth/callback`

Configurer les limites d'inscription et la confirmation e-mail selon la politique du pilote. La clé Supabase `service_role` reste exclusivement côté serveur.

```bash
npm run typecheck
npm run build
npm run dev
```

Ouvrir `http://localhost:3000`, créer un compte, puis importer un enregistrement de test de moins de 25 Mo.

## Variables d'environnement

| Variable | Obligatoire | Usage |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Oui | URL projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Oui | Clé publique Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Oui | Accès serveur aux opérations Storage/DB |
| `AI_PROVIDER` | Non | `demo` (défaut, exemples [DÉMO]) ou `cloudflare` (IA gratuite Workers AI) |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` | Si `cloudflare` | Accès Workers AI (niveau gratuit, quota limité) |
| `RESEND_API_KEY` + `EMAIL_FROM` | E-mail | Envoi e-mail transactionnel |
| `SLACK_WEBHOOK_URL` | Slack | Webhook entrant du canal |
| `TEAMS_WEBHOOK_URL` | Teams | Webhook/workflow Teams compatible JSON |
| `APP_URL` | Recommandé | URL canonique de l'application |

## Parcours fonctionnel
1. Inscription / connexion Supabase.
2. Création d'une réunion et dépôt d'un fichier.
3. Téléversement direct du navigateur vers Supabase Storage (évite le plafond de corps des fonctions serverless), dans un bucket privé et un chemin préfixé par l'identifiant utilisateur.
4. Transcription (Workers AI), puis synthèse structurée : résumé, décisions, actions et points clés.
5. Validation humaine obligatoire des résultats dans l’application.
6. Diffusion par un connecteur configuré et journalisation de la tentative acceptée par le fournisseur.
7. Mise à jour du statut des actions.

## Diffusion
- **E-mail :** Resend. Vérifier le domaine expéditeur et les règles anti-spam.
- **WhatsApp :** lien gratuit (wa.me, l’utilisateur envoie lui-même le texte validé) et connecteur Twilio optionnel (payant, inactif tant que les variables TWILIO_* sont absentes).
- **Slack :** webhook entrant configuré dans le workspace.
- **Teams :** URL de workflow/webhook Microsoft 365 compatible avec le payload JSON envoyé. Les anciens connecteurs Teams peuvent être retirés par Microsoft ; valider le type exact de workflow du tenant.

Le statut « Transmission acceptée » signifie que le fournisseur a accepté la requête, pas que chaque destinataire l'a lue.

## Déploiement Vercel
1. Pousser le dossier du projet dans un dépôt Git privé.
2. Importer le dépôt dans Vercel.
3. Ajouter les variables d'environnement dans Vercel (Production + Preview).
4. Configurer les URL Supabase Auth pour le domaine Vercel.
5. Déployer, puis tester un compte, un fichier audio court et chaque connecteur séparément.
6. Prévoir un domaine personnalisé, une politique de confidentialité, des conditions d'utilisation, une procédure de suppression/export et une politique de rétention audio.

## Sécurité et limites du pilote
- RLS sur les réunions et journaux de diffusion.
- Clé `service_role` utilisée uniquement côté serveur après vérification de session et propriété de la réunion.
- Bucket audio privé, chemin isolé par utilisateur, limite upload 25 Mo.
- En-têtes HTTP de protection de base.
- Pas encore de multi-tenant avec invitations, RBAC avancé, facturation, quotas, file de jobs durable, suppression automatisée/rétention, antivirus, SSO, audit complet ou monitoring distribué.
- Le traitement audio est synchrone dans une route API ; pour des fichiers longs et une production à volume, migrer vers une queue durable et un worker.
- Les sorties IA peuvent être inexactes : revue humaine obligatoire avant diffusion comme compte rendu officiel.
- Obtenir le consentement des participants et faire valider la base légale, l'information, la durée de conservation et les transferts de données avec le DPO/conseil juridique avant utilisation réelle, particulièrement en contexte santé.

## Scripts
- `npm run dev` : serveur de développement
- `npm run typecheck` : vérification TypeScript
- `npm run build` : build production
- `npm run lint` : ESLint

## Arborescence
- `app/` : pages, auth callback et API
- `components/` : actions et diffusion
- `lib/` : clients Supabase, validation et fournisseurs IA/notifications
- `supabase/schema.sql` : schéma et politiques RLS
- `.env.example` : variables à configurer

## Langues de transcription
Choix à la création d'une réunion : français (Whisper, Cloudflare), fon (MMS ajusté, Hugging Face, `HF_TOKEN`), yoruba (Whisper en mode yoruba, qualité limitée). En mode `demo` rien n'est envoyé ni transcrit. Qualité non testée sur de vrais audios. Le résumé Llama comprend mal fon et yoruba : relecture humaine obligatoire.
