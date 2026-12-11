# Agent and search discovery

The site's machine-readable entry point answers two different questions: “Could this engineer help with my project?” and “Where can I read or cite his writing?” The home page also offers a human route to view the work and discuss a contract.

- The existing [agent manifest](https://ilstarno.github.io/agent-manifest.json) now has a `startHere` map. The [profile](https://ilstarno.github.io/agent-profile.json) has a `contractBrief` with four bounded work areas, stable Work section links, both writing archives, and the existing public LinkedIn contact link. The paths in this report describe the production origin; new fields are not deployed by this branch.
- `get_contract_brief` is available in WebMCP and in the existing client used by local stdio MCP. It takes no arguments, returns published facts rather than inferring availability, and does not start a conversation, submit a form or send a message. HTTP-only clients find the same resource through OpenAPI or `llms.txt`.
- The homepage and Work page now have separate, descriptive titles and descriptions. The About page identifies its primary person using `ProfilePage` structured data. Canonical destinations, breadcrumbs, article headlines, social previews, legacy redirects, sitemap routes, and robots rules remain in place. See Google's [title guidance](https://developers.google.com/search/docs/appearance/title-link) and [ProfilePage guidance](https://developers.google.com/search/docs/appearance/structured-data/profile-page).

## Verification

The site built successfully; ten agent tests passed. All 44 browser tests passed and exercised the workflow from tool registration through the contract brief, checked all four evidence links, rejected unexpected input, and verified the home title, profile graph and breadcrumbs. The static publication checks covered 89 canonical documents, eight legacy redirects and a 281-artifact integrity manifest. All 78 published article sources were untouched and their standalone Markdown exports matched the redesign baseline byte for byte.

Search visibility was not inferred from these checks. Production Pages and Search Console were not changed by this PR. The current live sitemap XML, text index, sitemap index and robots.txt returned HTTP 200 when checked with a Googlebot user agent; this does not test Google Search Console processing.
