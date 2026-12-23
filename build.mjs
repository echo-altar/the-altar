// Builds the website: reads the page sources in src/ and writes plain HTML to docs/.
// Run with: node build.mjs (no packages to install)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

class DCLogic { props = {}; }

const get = (scope, path) => path.trim().split('.').reduce((v, k) => v?.[k], scope);
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fill = (html, scope) => html.replace(/\{\{([^}]+)\}\}/g, (_, path) => esc(get(scope, path)));

function expand(html, scope) {
  html = html.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>\n?([\s\S]*?)<\/sc-for>\n?/g,
    (_, list, as, body) => scope[list].map((item) => fill(body, { ...scope, [as]: item })).join(''));
  html = html.replace(/<sc-if value="\{\{(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (_, key, body) => (scope[key] ? body : ''));
  return html;
}

for (const file of readdirSync('src').filter((f) => f.endsWith('.html'))) {
  const src = readFileSync(`src/${file}`, 'utf8');
  const title = src.match(/<title>([\s\S]*?)<\/title>/)[1].replace(/&(?!\w+;)/g, '&amp;');
  const helmet = src.match(/<helmet>([\s\S]*?)<\/helmet>/)[1].trim();
  const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  let body = src.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1].trim();

  const Page = new Function('DCLogic', `${code}; return Component;`)(DCLogic);
  const values = new Page().renderVals();
  const hasRow = body.includes('ref="{{row}}"');
  body = body.replace(' ref="{{row}}"', ' id="row"');
  body = fill(expand(body, values), values);

  // A credit that is still a placeholder is left out of the finished page.
  body = body.replace(/<p[^>]*>[^<]*\[[A-Z]+\][^<]*<\/p>\n?/g, (line) => { console.warn(`${file}: left out ${line.replace(/<[^>]+>/g, '').trim()}`); return ''; });

  const text = body.match(/<p style="margin: 0; font-size: (?:19|20)px[^>]*>([^<]+)<\/p>/)?.[1]
    ?? 'Echo & Altar Records: releases and salons.';
  const image = body.match(/<img src="([^"]+)"/)?.[1];
  writeFileSync(`docs/${file}`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${text.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;')}">
<link rel="icon" href="favicon.png?v=2" sizes="32x32" type="image/png">
<link rel="icon" href="favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
${helmet}
</head>
<body>
${body.replace(/&(?![\w#]+;)/g, '&amp;')}
${hasRow ? '<script src="row.js"></script>\n' : ''}</body>
</html>
`);
  console.log(`docs/${file}`, image ? '' : '(no image)');
}
