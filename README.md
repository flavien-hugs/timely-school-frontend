# Timely School Frontend

Première tranche du `Dashboard Client` :

- connexion ;
- inscription d'un établissement ;
- création d'une session ;
- choix d'une offre ;
- dépôt d'une demande de paiement manuel ;
- accès au dashboard client.

## Architecture

Le frontend est un workspace Angular structuré selon `docs/architecture-applications.md` :

```text
apps/
  admin/
  dashboard-client/
  website/
libs/
  api-client/
  auth/
  models/
  ui/
  utils/
```

`dashboard-client` est l'application fonctionnelle actuelle. `admin` et `website` sont préparés comme emplacements d'applications distinctes.

Technologies frontend :

- Angular
- Tailwind CSS
- Angular Material
- Material Icons

## Lancement

```bash
npm install
npm run dev
```

Par défaut, le dashboard appelle l'API sur :

```text
http://127.0.0.1:8000
```
