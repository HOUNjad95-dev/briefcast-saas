# Checklist de mise en service BriefCast

## Configuration
- [ ] Projet Supabase créé
- [ ] `supabase/schema.sql` exécuté sans erreur
- [ ] Bucket `meeting-audio` privé présent
- [ ] Confirmation e-mail et URL de callback configurées
- [ ] Clé publique et clé service-role renseignées côté serveur (service-role jamais exposée au navigateur)
- [ ] Clé OpenAI renseignée et budget/limites définis
- [ ] Resend : domaine vérifié et expéditeur validé
- [ ] WhatsApp : sender approuvé, consentement et templates conformes
- [ ] Slack/Teams : webhooks créés et testés

## Tests fonctionnels
- [ ] Inscription, confirmation, connexion, déconnexion
- [ ] Accès dashboard refusé sans session
- [ ] Utilisateur A ne peut pas lire les réunions de B
- [ ] Upload direct Supabase valide < 25 Mo (vérifier RLS et limite bucket)
- [ ] Rejet des types MIME non autorisés et fichiers > 25 Mo
- [ ] Transcription sur fichier français court
- [ ] Synthèse : résumé, décisions, actions et points clés
- [ ] Échec OpenAI visible et statut `failed`
- [ ] Modification du statut d'une action
- [ ] Envoi e-mail à une adresse de test
- [ ] Envoi WhatsApp à un destinataire autorisé
- [ ] Slack et Teams testés séparément
- [ ] Vérification des journaux de diffusion

## Avant démonstration client
- [ ] Données de démonstration fictives uniquement
- [ ] Consentement des participants à l'enregistrement
- [ ] Relecture humaine des synthèses avant partage
- [ ] Politique de confidentialité, rétention et suppression publiées
- [ ] DPA / sous-traitants et transferts de données examinés
- [ ] Monitoring erreurs et alertes activés
- [ ] Backups Supabase et procédure de restauration testés
- [ ] Test mobile, navigateur et charge basique
- [ ] Limites d'usage et coûts IA vérifiés

**Ne pas qualifier le service de production-ready tant que toutes les vérifications critiques ne sont pas terminées.**
