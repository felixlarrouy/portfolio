# Portfolio photo

Site portfolio de photographe, construit avec Next.js 16 et TypeScript.

## Développement

```bash
npm run dev
```

## Images

Les trois dossiers d'images sont locaux et hors Git :

```text
images-original/ -> public/images/ -> public/images-thumbnails/
```

Pour ajouter une galerie : déposer les originaux dans `images-original/galleries/<slug>/`, ajouter son entrée dans `src/data/galleries.ts`, puis lancer `npm run photos` et `npm run build`. La commande `photos` synchronise automatiquement `public/` avec le serveur (`felix@ssh.qtrd.fr:/srv/felixportfolio/public`) ; `rsync --delete` y supprime les fichiers qui n'existent plus localement. Commiter ensuite `src/data/photo-manifest.json`.

Pour proposer un tirage : déposer l'original (JPEG ou PNG) dans `images-original/tirages/`, puis lancer `npm run photos`. La liste `/tirages` et les fiches `/tirages/<slug>` sont générées depuis `tirages` dans `src/data/photo-manifest.json` ; le slug et le titre sont dérivés du nom du fichier (les tirets et `_` deviennent des espaces dans le titre). Les images et miniatures générées sont synchronisées sur le serveur par `npm run photos` ; le manifeste reste à commiter (les images ne sont pas suivies par Git).

Le papier Fine Art, les formats et les tarifs du configurateur se règlent dans `src/data/print-config.ts`. Les prix de base sont exprimés en euros par format (`null` indique un tarif à renseigner) ; `salePriceMultiplier` est appliqué pour calculer le prix de vente final, arrondi au centime. Par exemple, un prix de base de `20` avec un coefficient de `1.5` donne un prix de vente de `30 €`. Le coefficient vaut `1` par défaut. Seuls les formats au ratio 3:2 sont proposés et leur affichage s'oriente automatiquement selon la photo.

## Mise en ligne

Commande de déploiement à compléter.
