# Routine A : audit des bugs

1. Lire GEMINI.md. Lancer typecheck, lint, build. Noter chaque erreur telle quelle.
2. Lire les routes API : authentification, droits par utilisateur/organisation, validation des entrées, erreurs renvoyées au navigateur, double clic, traitements bloqués, limites de taille.
3. Tester dans un navigateur (Chrome DevTools MCP si installé) : parcours principal, mobile 375 px, console sans erreur.
4. Rendre un tableau : problème | fichier/ligne | gravité (bloquant, important, mineur) | preuve | correctif proposé.
5. Corriger d'abord les bloquants sur une branche, relancer les vérifications, joindre les sorties.
6. Ne rien déclarer corrigé sans la preuve.
