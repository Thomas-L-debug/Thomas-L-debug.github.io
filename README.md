# Thomas Loriot — Portfolio

Site personnel bilingue FR/EN. En ligne : [thomas-l-debug.github.io](https://thomas-l-debug.github.io/).

Site statique (HTML, CSS, JS). Le contenu vit dans [`data/portfolio.json`](data/portfolio.json).

## Lancer en local

Le JSON est chargé en `fetch` : ouvrir `index.html` en `file://` ne suffit pas.

```bash
./serve.sh          # http://localhost:8081/
./serve.sh 8080     # autre port
```

Équivalent : `python3 -m http.server 8081` depuis la racine du dépôt.

## Mettre à jour le contenu

| Quoi | Où |
|---|---|
| Textes, expériences, projets, skills | `data/portfolio.json` |
| CV français / anglais | `assets/pdf/CV_Thomas_Loriot_2026_fr.pdf` et `_en.pdf` |
| Photo, visuels projets, Open Graph | `assets/images/`, `assets/projects/` |

Les champs bilingues sont des objets `{ "fr": "...", "en": "..." }`. Un projet n’apparaît que si `"featured": true`.

## Déploiement

Push sur `main` → GitHub Pages (`Thomas-L-debug.github.io`).
