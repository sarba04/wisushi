/**
 * Accès aux textes de src/content/fr.json.
 * Convention : un texte préfixé « [À VALIDER] » est provisoire. Le préfixe est retiré à l'affichage
 * et l'élément reçoit data-draft (surligné en jaune avec ?draft=1).
 */
import fr from './fr.json';

const DRAFT = '[À VALIDER]';
type Dict = Record<string, unknown>;

function lookup(key: string): unknown {
  return key.split('.').reduce<unknown>((o, k) => (o as Dict | undefined)?.[k], fr as Dict);
}

export function raw(key: string): string {
  const v = lookup(key);
  if (typeof v !== 'string') throw new Error(`Texte manquant : ${key}`);
  return v;
}

export const isDraftText = (s: string) => s.trimStart().startsWith(DRAFT);
export const clean = (s: string) => s.replace(DRAFT, '').trim();

/** Texte brut sans le marqueur. */
export const t = (key: string, vars: Record<string, string | number> = {}) =>
  Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), clean(raw(key)));

/** true si le texte est encore [À VALIDER]. */
export const draft = (key: string) => isDraftText(raw(key));

/** Attributs à étaler sur l'élément qui affiche le texte. */
export const d = (key: string) => (draft(key) ? { 'data-draft': '' } : {});

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML échappé, *mot* → <em>mot</em>, \n → <br>. */
export const rich = (s: string) =>
  esc(clean(s)).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');

/** Lignes d'un titre (séparées par \n), chacune en HTML riche. Pour les révélations ligne par ligne. */
export const lines = (key: string) => clean(raw(key)).split('\n').map((l) => rich(l));

/** Valeur brute (tableaux/objets) pour les listes. */
export const list = <T = unknown>(key: string) => lookup(key) as T;

/** Version texte (sans *) pour les attributs alt/aria/meta. */
export const plain = (s: string) => clean(s).replace(/\*/g, '').replace(/\n/g, ' ');
