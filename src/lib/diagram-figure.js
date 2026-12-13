// Only decorate authored technical figures. Never rewrite article sources or exports.
const technicalFigure = /<figure class="technical-figure">\s*(<img\b[^>]*\bsrc="(\/assets\/diagrams\/[a-z0-9-]+\.svg)"[^>]*>)\s*(<figcaption>[\s\S]*?<\/figcaption>)\s*<\/figure>/g;

export function decorateDiagramFigures(html) {
 return html.replace(technicalFigure, (_, image, source, caption) => (
  '<figure class="technical-figure">' +
  '<div class="diagram-controls"><span>Scroll sideways to read the diagram.</span>' +
  '<a href="' + source + '">Open full-size diagram</a></div>' +
  '<div class="diagram-scroll" role="region" aria-label="Scrollable diagram" tabindex="0">' + image + '</div>' +
  caption + '</figure>'
 ));
}
