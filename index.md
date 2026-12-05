---
layout: default
title: Indrit Zeqiri — Software Engineer and Architect
description: Staff engineer and software architect with experience leading enterprise projects across Europe and the United States.
---
<p class="meta">Software engineering · Architecture · Technical leadership</p>
# Engineering and independent work

<p class="lead">I'm Indrit, a software engineer and architect. I've been building software professionally since 2012, working with companies across Europe and the United States.</p>

Much of my work involves understanding how a business operates, finding what could work better and leading the development of software to address those problems. I still write code.

[Selected work](/work/) · [Independent projects](/projects/) · [About me](/about/)

## Selected work

<div class="entry"><h3><a href="/work/#logistics">A routing platform for logistics operations</a></h3><p>Coordinating vehicle routes and tracking across a distributed delivery network.</p></div>
<div class="entry"><h3><a href="/work/#enterprise">Enterprise software in education</a></h3><p>Bringing enrollment, communications and business workflows into an integrated system.</p></div>
<div class="entry"><h3><a href="/work/#identity">Digital identity and electronic signatures</a></h3><p>Connecting identity verification, document signing and secure infrastructure for regulated workflows.</p></div>

## Independent work

[Orchestrata](/projects/orchestrata/) — constraint optimization for business operations.

[Commodo AI](/projects/commodo-ai/) — useful AI running locally.

[pdfShield](/projects/pdfshield/) — reusable document processing.

## Writing

I write about engineering, architecture and the decisions that come with building software.

{% for post in site.posts limit:3 %}<div class="entry"><a href="{{ post.url }}">{{ post.title | escape }}</a><p class="meta">{{ post.date | date: "%-d %B %Y" }}</p></div>{% endfor %}

[All writing](/blog/)
