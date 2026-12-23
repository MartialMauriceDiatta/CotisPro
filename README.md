# CotisPro

Application Flutter/Dart hors ligne de gestion locale des cotisations, avec SQLite.

## Fonctionnement

- Aucun compte, aucune authentification et aucun service Internet.
- Les données sont enregistrées localement dans SQLite sur le téléphone.
- Gestion simple des membres et des cotisations.

## Installation et lancement

Flutter n'est pas installé sur l'ordinateur utilisé pour cette migration. Le projet
peut être compilé directement par GitHub Actions :

1. Pousser le dépôt sur la branche `main`.
2. Ouvrir l'onglet Actions.
3. Lancer `CotisPro Android APK`.
4. Télécharger `app-release.apk` dans les artefacts.

Si Flutter est installé ultérieurement sur un autre ordinateur :

```bash
flutter pub get
flutter run
flutter build apk --release
```
