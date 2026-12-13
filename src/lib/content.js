import fs from 'node:fs';
import matter from 'gray-matter';
import { marked } from 'marked';
import { sections } from './agent-index.js';
import { rawPapers } from './raw-content.js';
import { decorateDiagramFigures } from './diagram-figure.js';

function publicationRenderer() {
 const renderer = new marked.Renderer();
 renderer.table = function (token) {
  const table = marked.Renderer.prototype.table.call(this, token);
  return '<div class="table-scroll" role="region" aria-label="Table" tabindex="0">' + table + '</div>\n';
 };
 return renderer;
}
export function papers() {
 return rawPapers().map(paper => {
  const headings = sections(paper.body);
  let index = 0;
  const renderer = publicationRenderer();
  renderer.heading = function (token) {
   const { id } = headings[index++];
   return '<h' + token.depth + ' id="' + id + '">' + this.parser.parseInline(token.tokens) + '</h' + token.depth + '>\n';
  };
  return { ...paper, html: decorateDiagramFigures(marked.parse(paper.body, { renderer })) };
 });
}

export function page(path) {
 const { data, content } = matter(fs.readFileSync(path, 'utf8'));
 const headings = [];
 const renderer = publicationRenderer();
 renderer.heading = function (token) {
  const marker = /\s+\{#([a-z][a-z0-9-]*)\}$/.exec(token.text);
  if (!marker) return marked.Renderer.prototype.heading.call(this, token);
  const title = token.text.slice(0, marker.index);
  const [, id] = marker;
  headings.push({ title, id });
  return '<h' + token.depth + ' id="' + id + '">' + this.parser.parseInline(marked.Lexer.lexInline(title)) + '</h' + token.depth + '>\n';
 };
 const html = marked.parse(content.replace(/\{%[\s\S]*?\{% endfor %\}/g, ''), { renderer });
 return { ...data, html, headings };
}
