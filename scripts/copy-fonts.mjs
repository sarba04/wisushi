// Copie les woff2 (sous-ensemble latin) depuis @fontsource vers public/fonts (auto-hébergement).
import { mkdirSync, copyFileSync } from 'node:fs';
const out = 'public/fonts';
mkdirSync(out, { recursive: true });
const files = [
  ['cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff2'],
  ['cormorant-garamond', 'cormorant-garamond-latin-500-italic.woff2'],
  ['cormorant-garamond', 'cormorant-garamond-latin-600-normal.woff2'],
  ['inter', 'inter-latin-400-normal.woff2'],
  ['inter', 'inter-latin-500-normal.woff2'],
  ['inter', 'inter-latin-600-normal.woff2'],
];
for (const [pkg, f] of files) copyFileSync(`node_modules/@fontsource/${pkg}/files/${f}`, `${out}/${f}`);
console.log(`${files.length} polices copiées dans ${out}`);
