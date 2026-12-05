# Engineering notes and independent work

My personal space on the web. I write about software engineering, architecture, business operations and the experience of taking projects from an idea into production. I also share what I'm building independently and what I learn along the way.

**[Visit the website](https://ilstarno.github.io/)** · [Read the blog](https://ilstarno.github.io/blog/) · [Selected work](https://ilstarno.github.io/work/)

## Projects

- [Orchestrata](https://ilstarno.github.io/projects/orchestrata/) — operational planning and resource allocation.
- [pdfShield](https://ilstarno.github.io/projects/pdfshield/) — reusable document processing.
- [Commodo AI](https://ilstarno.github.io/projects/commodo-ai/) — local AI inference.

## About the site

A small, static Jekyll website hosted on GitHub Pages. Articles are written in Markdown, with an RSS feed, sitemap and support for light and dark appearances. The site keeps dependencies to a minimum and does not require client-side JavaScript.

## Writing and maintenance

Articles live in `_posts/`. Create a file named `YYYY-MM-DD-article-title.md` using the actual publication date and the following front matter:

```yaml
---
layout: post
title: Article title
description: A short description of the article.
---
```

Write the article below the front matter. GitHub Pages builds the site from `main`; the blog archive, feed and sitemap are generated during the build.

[RSS feed](https://ilstarno.github.io/feed.xml)
