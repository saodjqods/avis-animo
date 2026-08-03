const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-5';

export async function callClaude({ apiKey, system, user, maxTokens = 6000 }) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text;
  if (!text) {
    throw new Error('Réponse Anthropic vide ou mal formée.');
  }
  return text;
}

export function parseArticleJson(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '');

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Impossible de parser le JSON renvoyé par le modèle : ${err.message}\n---\n${cleaned.slice(0, 500)}`);
  }

  const required = ['title', 'description', 'slug', 'keywords', 'content'];
  for (const field of required) {
    if (!parsed[field]) {
      throw new Error(`Champ manquant dans la réponse du modèle : "${field}"`);
    }
  }
  return parsed;
}
