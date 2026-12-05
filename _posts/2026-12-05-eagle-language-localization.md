---
layout: post
title: "Localized syntax and the separation of language from execution"
description: "Historical notes on the Eagle programming language documentation."
archive_order: 1
project_year: 2016
---

## Abstract

The Eagle repository, created September 2016, documents a BASIC-like language using Albanian syntax, a parser and an independent virtual machine. Its stated motivation was programming education. The surviving public documentation provides a useful starting point for examining language localization without conflating surface syntax with execution semantics.

## 1. Historical record

ReadMe_English describes an initial JVM direction followed by an independent VM and parser. It identifies .egp as the source extension and .exf as the executable extension, with Windows as the supported platform described at the time. The public repository contains documentation and artwork rather than compiler source, so the instruction set and parser implementation cannot be reconstructed from it.

## 2. Language architecture

A localized language can map keywords to language-independent token kinds. The parser consumes token kinds rather than their original spellings. The resulting syntax tree can be lowered to an intermediate representation and executed by a VM or compiled for an existing runtime.

```text
localized source -> lexer -> tokens -> parser -> AST -> IR -> execution
```

This separation is an architectural analysis, not a reconstruction of Eagle's actual implementation. A JVM does not inherently require English keywords: a frontend can translate localized syntax into bytecode. The historical documentation's choice of a separate VM is therefore distinct from the technical necessity of localization.

<figure class="technical-figure">
  <img src="/assets/diagrams/eagle-language-localization.svg" alt="Language frontend and execution" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. Localized spelling is resolved at the frontend; execution operates on language-independent structures.</figcaption>
</figure>

## 3. Unicode and diagnostics

A localized lexer needs an explicit source encoding and identifier policy. Canonically equivalent Unicode sequences may compare differently unless normalization is defined. Keyword matching and case handling must be specified rather than inherited from the host machine's locale.

Diagnostics are also part of the educational interface. Source spans should survive lowering so errors can be reported in terms of the original program rather than internal instruction offsets.

## 4. Evaluation

A compiler test suite would compare equivalent programs across localized syntax variants, validate source spans, reject malformed input and test execution semantics independently of keyword spelling. Without the historical compiler source these remain evaluation criteria, not measured results.

## 5. Source

[Eagle programming language](https://github.com/ilstarno/Eagle-Programing-Language), ReadMe_English and the repository's multilingual documentation.
