# Motion Lab

Playground de 10 micro-interactions construit avec React, Vite et Framer Motion.

## Développement local

```bash
npm install
npm run dev
```

## Publication GitHub Pages

Le site est compilé automatiquement par le workflow `.github/workflows/deploy.yml` à chaque push sur `main`.

Dans **Settings → Pages → Build and deployment**, la source doit être **GitHub Actions**. Ne pas utiliser « Deploy from a branch » : le dépôt contient le code source Vite et le site publié doit provenir du dossier `dist` généré par le build.

URL publique : https://joka521.github.io/testa/

## Les 10 interactions

1. Liquid heart
2. Squash & stretch toggle
3. Segmented control
4. Expanding search
5. Transform-origin menu
6. Skeleton loader
7. Morphing button
8. Hold to confirm
9. Magnetic button
10. Velocity tilt 3D


## Module Business Rentable / Atelier Visible

Le site commercial et sa démonstration sont intégrés dans `public/business/` et publiés sur la même origine :
- `/testa/business/` — site commercial Atelier Visible.
- `/testa/business/demo-nettoyage.html` — démonstration fictive.

Les documents de lancement et le kit commercial sont conservés dans `docs/business-rentable/`. Le laboratoire TESTA reste l'application principale ; le lien « Business » ouvre le module commercial.
