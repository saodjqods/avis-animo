# Avis Animo — blog d'affiliation automatisé (objets connectés pour animaux)

Site Astro qui publie automatiquement, chaque jour, un guide de ~2500 mots
sur les objets connectés pour chiens et chats (comparatif, guide d'achat ou
article de fond en rotation), avec liens affiliés Amazon insérés
automatiquement.

## Comment ça marche

```
GitHub Actions (cron quotidien)
  → scripts/generate-article.mjs
  → appelle l'API Claude pour rédiger l'article
  → insère les liens affiliés Amazon.fr
  → écrit un fichier .mdx dans src/content/articles/
  → commit + push
  → Vercel détecte le push et redéploie le site automatiquement
```

Aucun serveur à gérer : GitHub Actions génère le contenu, Vercel héberge le
site statique.

## Mise en route

### 1. Créer le dépôt GitHub

```bash
cd ~/avis-animo
git init
git add .
git commit -m "Initial commit"
```

Crée un dépôt sur GitHub puis pousse ce projet dedans.

### 2. Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com), connecte-toi avec GitHub.
2. "Add New Project" → importe ce dépôt. Vercel détecte Astro automatiquement,
   aucune configuration nécessaire.
3. Une fois déployé, note l'URL (ex: `https://ton-projet.vercel.app`).
4. Dans les réglages Vercel, ajoute une variable d'environnement
   `SITE_URL` avec cette URL (ou ton nom de domaine si tu en connectes un).

### 3. Obtenir une clé API Anthropic

1. Crée un compte sur [console.anthropic.com](https://console.anthropic.com).
2. Génère une clé API dans Settings → API Keys.
3. Ajoute du crédit (quelques euros suffisent pour des mois d'articles —
   voir estimation des coûts plus bas).

### 4. Configurer les secrets GitHub Actions

Dans le dépôt GitHub : Settings → Secrets and variables → Actions → New
repository secret. Ajoute :

- `ANTHROPIC_API_KEY` : ta clé Anthropic
- `AMAZON_TAG` : un tag placeholder pour commencer, ex `monsite-21` (tu le
  remplaceras par ton vrai tag une fois le compte Amazon Associates
  approuvé — aucune modification de code nécessaire)

### 5. Tester manuellement

Dans GitHub → Actions → "Génération quotidienne d'article" → "Run workflow"
pour générer un premier article sans attendre le cron. Vérifie le résultat
sur ton site Vercel après le redéploiement automatique (1-2 min).

Le cron est réglé sur 06:00 UTC chaque jour (modifiable dans
`.github/workflows/daily-article.yml`).

### 6. Demander l'accès à Amazon Associates

**Important** : Amazon exige un site déjà en ligne avec du contenu original
avant d'accepter une candidature. Génère donc **au moins 15-20 articles**
(via des runs manuels répétés du workflow, ou attends ~3 semaines de cron
quotidien) avant de postuler sur
[affiliate-program.amazon.fr](https://affiliate-program.amazon.fr).

Une fois approuvé, Amazon te donne ton vrai tag d'affiliation (ex:
`tonsite-21`) : remplace la valeur du secret `AMAZON_TAG` avec ce tag, sans
autre changement.

⚠️ Amazon exige au moins **3 ventes qualifiantes dans les 180 jours**
suivant l'inscription pour garder le compte actif. Si le compte est fermé
faute de ventes, tu peux généralement redemander plus tard.

## Obligations légales (France)

- Complète [src/pages/mentions-legales.astro](src/pages/mentions-legales.astro)
  avec ta véritable identité (nom, statut, SIRET une fois immatriculé,
  adresse, email).
- Pour percevoir légalement des revenus d'affiliation en France, tu dois
  être immatriculé (auto-entrepreneur/micro-entreprise a minima) avant de
  facturer/déclarer ces revenus.
- La mention de disclosure affilié Amazon est déjà intégrée automatiquement
  sur chaque article et en pied de page — ne la supprime pas, elle est
  obligatoire.
- Si tu ajoutes un outil d'analytics avec cookies plus tard, ajoute un
  bandeau de consentement RGPD et mets à jour
  [src/pages/politique-de-confidentialite.astro](src/pages/politique-de-confidentialite.astro).

## Personnaliser

- **Sujets couverts** : édite `scripts/topics.json` (ajoute/retire des
  sous-thématiques).
- **Ton, structure, règles de rédaction** : édite
  `scripts/lib/prompt.mjs`.
- **Fréquence de publication** : modifie le cron dans
  `.github/workflows/daily-article.yml` (ex: deux fois par jour).
- **Design du site** : `src/layouts/Base.astro` et les styles associés.

## Limites connues

- Les liens affiliés pointent vers une **page de résultats de recherche
  Amazon.fr** (`amazon.fr/s?k=...&tag=...`), pas vers un produit précis
  avec image/prix en temps réel. C'est volontaire : sans accès à la
  Product Advertising API (réservée aux comptes avec historique de ventes),
  il n'y a aucun moyen fiable de connaître automatiquement le bon ASIN, le
  prix exact ou la disponibilité d'un produit — un lien direct risquerait
  d'être faux ou mort. Une fois ton compte Amazon actif avec des ventes,
  on pourra migrer vers la Product Advertising API pour des liens produit
  précis avec images et prix.
- Le modèle est instruit de ne pas inventer de prix ou de références
  précises non vérifiables, pour éviter les affirmations fausses.
- Aucune image n'est générée automatiquement pour les articles.

## Coûts estimés

- Hébergement Vercel : gratuit (plan Hobby, largement suffisant).
- GitHub Actions : gratuit (usage largement sous les quotas gratuits pour
  1 run/jour de quelques minutes).
- API Anthropic : un article de 2500 mots coûte de l'ordre de quelques
  centimes à ~1€ selon le modèle utilisé, soit environ 10-30€/mois pour un
  article par jour.
