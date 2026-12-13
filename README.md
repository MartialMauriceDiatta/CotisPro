# CotisPro

Application Android hors ligne de gestion des cotisations mensuelles, construite avec Expo, React Native, TypeScript, Expo Router et SQLite.

## Fonctionnalités

- Accès direct à l'application, sans écran de connexion
- Tableau de bord calculé depuis SQLite
- Gestion des membres actifs/inactifs
- Versements indépendants en montants entiers FCFA
- Historique général et annulation traçable
- Rapports PDF avec synthèse, détails, contributeurs et non-contributeurs
- Partage et impression avec Expo Print et Expo Sharing

## Démarrage

```bash
npm install --legacy-peer-deps
npx expo start
```

Pour Android : `npm run android` avec un émulateur ou un appareil connecté.

## Architecture

```text
app/                 Routes Expo Router
src/core/database/   Schéma SQLite, migrations et règles financières
src/core/theme/      Identité visuelle
src/features/        Authentification, rapports et services métier
src/types/           Types TypeScript
tests/               Tests Jest
```

## Sécurité et accès

Cette version ne contient aucune authentification. Toute personne ayant accès à l'appareil peut ouvrir l'application et consulter les données locales. Les informations restent sur l'appareil mais ne bénéficient pas d'une protection par mot de passe.

## SQLite

Le fichier local `cotispro.db` contient les tables `MANAGER`, `MEMBERS`, `CONTRIBUTIONS` et `AUDIT_LOGS`. Les montants sont des entiers FCFA. Les versements annulés restent en base avec statut `cancelled` et sont exclus des statistiques.

## Build Android APK

Le workflow GitHub Actions génère le projet Android avec Expo Prebuild, compile un APK debug avec Gradle et publie le fichier `app-debug.apk` comme artefact. Aucun compte Expo, secret ou service EAS n'est nécessaire.

Pour lancer le build, pousser sur `main` ou démarrer manuellement `CotisPro Android APK` depuis l'onglet Actions. Une fois terminé, télécharger `CotisPro-Android-APK` dans les artefacts de l'exécution.

## Installation sur Android

1. Autoriser l'installation depuis la source choisie dans les paramètres Android.
2. Installer le fichier `.apk` téléchargé.
3. Ouvrir CotisPro.
4. Les données sont stockées localement sur l'appareil.
