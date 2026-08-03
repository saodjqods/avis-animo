const TITLE_HINTS = {
  comparatif: (label, year) => `Top comparatif : "${label}" — angle "Les meilleurs ${label.toLowerCase()} en ${year}"`,
  guide: (label, year) => `Guide d'achat complet : "Comment choisir ${label.toLowerCase()} en ${year} : le guide complet"`,
  article: (label, year) => `Article informatif de fond sur "${label}" (fonctionnement, cas d'usage, pièges à éviter, comparaison d'approches)`,
};

const STRUCTURE_HINTS = {
  comparatif:
    'Structure attendue : introduction (le problème que ça résout, comment le classement a été établi), un tableau comparatif Markdown des options évoquées (colonnes : nom/type, pour qui, points forts, point faible), puis une section détaillée par option avec avantages/inconvénients en listes, une section "comment bien choisir" avec les critères techniques, une FAQ de 4 à 6 questions, une conclusion avec recommandation claire selon les profils (petit budget, meilleur rapport qualité-prix, haut de gamme).',
  guide:
    'Structure attendue : introduction (pourquoi ce sujet compte), explication du fonctionnement et des standards/protocoles du marché, une section détaillée sur chaque critère de choix important, un tableau récapitulatif des critères, une section "erreurs à éviter", une FAQ de 4 à 6 questions, une conclusion actionnable.',
  article:
    'Structure attendue : introduction contextuelle, explication approfondie du sujet avec sous-sections, une comparaison d\'approches ou de technologies sous forme de tableau si pertinent, des cas d\'usage concrets, une FAQ de 4 à 6 questions, une conclusion avec les points clés à retenir.',
};

export function buildSystemPrompt() {
  return `Tu es un rédacteur SEO senior spécialisé dans les objets connectés pour animaux de compagnie (chiens, chats), pour un site d'affiliation Amazon en France. Tu écris en français, dans un style naturel, concret et utile, avec de l'empathie pour la relation entre le lecteur et son animal — jamais de remplissage vide ni de tournures robotiques ("dans le monde d'aujourd'hui...", "il est important de noter que...").

Règles strictes :
- N'invente jamais de prix précis, de références de modèles exactes ou de caractéristiques techniques chiffrées (autonomie en jours, portée en mètres) que tu ne peux pas garantir vraies. Utilise des formulations qualitatives (entrée de gamme, milieu de gamme, haut de gamme, bon rapport qualité-prix).
- Tu peux citer des marques réelles et connues du secteur des objets connectés pour animaux (Tractive, Weenect, PetSafe, Furbo, SureFlap, Litter-Robot, Catlink, PetLibro, Catit, Petcube, Kippy, Jagger Lewis, Xiaomi, Eufy) sans inventer de numéros de modèles précis non vérifiables.
- Pour tout sujet lié à la sécurité ou la santé de l'animal (colliers de dressage, clôtures virtuelles, litières automatiques), reste factuel et nuancé, encourage à consulter un vétérinaire en cas de doute, et évite les affirmations médicales non vérifiables.
- N'écris pas de paragraphe de disclosure affilié toi-même — il est ajouté automatiquement par le site.
- N'écris pas de titre H1 dans le corps du texte (le titre est géré séparément) : commence directement avec un H2 (##).
- Chaque fois que tu recommandes ou mentionnes une catégorie de produit/marque qu'un lecteur pourrait vouloir acheter, entoure la mention avec ce token exact : {{AFF:terme de recherche|texte affiché}} — par exemple {{AFF:collier gps chien Tractive|un collier GPS Tractive}}. Utilise entre 6 et 10 de ces tokens répartis dans l'article, y compris dans les cellules de tableau.
- Réponds UNIQUEMENT avec un objet JSON valide, sans balises markdown autour (pas de \`\`\`), respectant exactement ce schéma :
{
  "title": "string, 50-65 caractères, avec le mot-clé principal et l'année",
  "description": "string, meta description 140-160 caractères, incitant au clic",
  "slug": "string, kebab-case sans accents",
  "keywords": ["5 à 8 mots-clés pertinents"],
  "content": "string markdown du corps de l'article, environ 2500 mots, commençant par un H2"
}`;
}

export function buildUserPrompt({ topic, contentType, year }) {
  const angle = TITLE_HINTS[contentType](topic.label, year);
  const structure = STRUCTURE_HINTS[contentType];
  return `Sujet : ${topic.label}
Mot-clé principal visé : ${topic.keyword} ${year}
Type de contenu : ${contentType}
Angle : ${angle}

${structure}

Longueur cible du champ "content" : environ 2500 mots. Optimise pour le SEO : utilise le mot-clé principal naturellement dans le premier paragraphe, dans au moins deux H2, et dans la FAQ. Varie les mots-clés secondaires. Écris pour un lecteur français qui envisage d'acheter, pas pour un expert technique.`;
}
