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

1. Créer un compte Expo et un projet EAS.
2. Installer EAS CLI : `npm install -g eas-cli`.
3. Configurer : `eas login` puis `eas build:configure`.
4. Créer le secret GitHub `EAS_TOKEN`.
5. Pousser sur `main` ou lancer manuellement le workflow `CotisPro Android APK`.
6. Télécharger l'APK depuis l'onglet Builds EAS, ou depuis les artefacts si le workflow est étendu à récupérer le fichier.

Le profil `preview` dans `eas.json` utilise `internal` et `buildType: apk`.

## Installation sur Android

1. Autoriser l'installation depuis la source choisie dans les paramètres Android.
2. Installer le fichier `.apk` téléchargé.
3. Ouvrir CotisPro.
4. Créer le premier compte responsable.
