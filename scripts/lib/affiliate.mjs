const AFF_TOKEN = /\{\{AFF:([^|{}]+?)(?:\|([^{}]+?))?\}\}/g;
const COMBINING_MARKS = new RegExp('[\\u0300-\\u036f]', 'g');

export function insertAffiliateLinks(markdown, amazonTag) {
  return markdown.replace(AFF_TOKEN, (_match, searchTerm, label) => {
    const term = searchTerm.trim();
    const display = (label ?? term).trim();
    const url = `https://www.amazon.fr/s?k=${encodeURIComponent(term)}&tag=${encodeURIComponent(amazonTag)}`;
    return `[${display}](${url})`;
  });
}

export function slugify(input) {
  return input
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
