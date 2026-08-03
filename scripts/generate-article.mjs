import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { callClaude, parseArticleJson } from './lib/anthropic.mjs';
import { buildSystemPrompt, buildUserPrompt } from './lib/prompt.mjs';
import { insertAffiliateLinks, slugify } from './lib/affiliate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const TOPICS_PATH = path.join(__dirname, 'topics.json');
const STATE_PATH = path.join(__dirname, 'topics-state.json');
const ARTICLES_DIR = path.join(ROOT, 'src/content/articles');

const CONTENT_TYPES = ['comparatif', 'guide', 'article'];

function loadState() {
  if (!existsSync(STATE_PATH)) {
    return { topicIndex: 0, typeIndex: 0, history: [] };
  }
  return JSON.parse(readFileSync(STATE_PATH, 'utf-8'));
}

function saveState(state) {
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function buildFrontmatter({ title, description, pubDate, contentType, category, keywords }) {
  const esc = (s) => s.replace(/"/g, '\\"').replace(/\r?\n/g, ' ').trim();
  const kwList = keywords.map((k) => `"${esc(String(k))}"`).join(', ');
  return `---
title: "${esc(title)}"
description: "${esc(description)}"
pubDate: ${pubDate}
contentType: ${contentType}
category: "${esc(category)}"
keywords: [${kwList}]
draft: false
---
`;
}

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const amazonTag = process.env.AMAZON_TAG;

  if (!apiKey) throw new Error('ANTHROPIC_API_KEY manquant dans les variables d\'environnement.');
  if (!amazonTag) throw new Error('AMAZON_TAG manquant dans les variables d\'environnement.');

  const topics = JSON.parse(readFileSync(TOPICS_PATH, 'utf-8'));
  const state = loadState();

  const topic = topics[state.topicIndex % topics.length];
  const contentType = CONTENT_TYPES[state.typeIndex % CONTENT_TYPES.length];
  const year = new Date().getFullYear();

  console.log(`→ Génération : "${topic.label}" (${contentType}) pour ${year}`);

  const system = buildSystemPrompt();
  const user = buildUserPrompt({ topic, contentType, year });
  const rawText = await callClaude({ apiKey, system, user });
  const article = parseArticleJson(rawText);

  const slug = slugify(article.slug || article.title);
  const pubDate = todayIso();
  const contentWithLinks = insertAffiliateLinks(article.content, amazonTag);

  const frontmatter = buildFrontmatter({
    title: article.title,
    description: article.description,
    pubDate,
    contentType,
    category: topic.label,
    keywords: article.keywords,
  });

  if (!existsSync(ARTICLES_DIR)) mkdirSync(ARTICLES_DIR, { recursive: true });

  const filename = `${pubDate}-${slug}.mdx`;
  const filepath = path.join(ARTICLES_DIR, filename);
  writeFileSync(filepath, frontmatter + '\n' + contentWithLinks.trim() + '\n');

  state.topicIndex = (state.topicIndex + 1) % topics.length;
  state.typeIndex = (state.typeIndex + 1) % CONTENT_TYPES.length;
  state.history = [
    ...(state.history ?? []),
    { date: pubDate, topicId: topic.id, contentType, slug },
  ].slice(-200);
  saveState(state);

  console.log(`✅ Article généré : ${filename}`);
  console.log(`   Titre : ${article.title}`);
}

main().catch((err) => {
  console.error('❌ Échec de la génération :', err.message);
  process.exit(1);
});
