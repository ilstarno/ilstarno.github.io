---
layout: default
title: pdfShield
description: Native PDF engineering, document automation and electronic signature workflows for connected business systems.
---
# pdfShield

## From business data to signed documents

pdfShield is a native PDF engine written in Zig and the foundation of a document automation and electronic signature platform built to compete directly with DocuSign, PandaDoc and PDF Butler on quality and price. The SaaS platform and developer SDKs are in final testing, with public release expected within days.

## Two ways to use pdfShield

**SaaS:** Document generation, templates, electronic signatures and connected agreement workflows for business teams.

**Developer SDKs:** Native document processing embedded directly into applications, without requiring the SaaS workflow.

The competitive goal is high-quality document output, reliable workflows, deep integrations and competitive pricing. Comparative performance, feature parity and pricing advantages will be evaluated against published release capabilities and commercial terms.

## The engine

- Read PDF documents and resolve their object structures.
- Generate PDF from structured JSON, HTML and restricted Markdown.
- Apply typed document edits through incremental updates.
- Perform structural validation.
- Integrate through a C ABI, Rust, Go, C#, Java and PHP SDKs, and WebAssembly.

The engine accepts bytes and returns bytes. External resource retrieval is delegated to the host. A native HTML layout pipeline avoids requiring a browser process for document generation.

## The product

The product direction combines reusable document templates, visual document preparation, electronic signature requests, recipient workflows and integration with business records. The aim is to reduce manual document preparation, duplicate data entry and disconnected agreement tracking.

### Salesforce

A native package experience is a priority: prepare agreements from accounts, contacts, opportunities and custom objects, populate templates from CRM data, initiate signature workflows and associate completed documents with their originating records.

### HubSpot

An embedded app experience is intended to bring document preparation and agreement status into contact, company and deal workflows, with reusable mappings and automation.

### Connected systems

The integration direction extends to ERP, storage, identity, email and workflow systems through explicit interfaces. These are product goals; individual connector availability and marketplace approval have not been established.

## Where it can help

| Workflow | Intended benefit |
|---|---|
| Sales proposals and quotes | Generate documents from existing record data |
| Contracts and agreements | Connect preparation, recipient routing and signature requests |
| Customer onboarding | Reduce repeated data entry and track document completion |
| Operational reporting | Generate structured, repeatable PDF reports |
| Embedded applications | Use the native engine through language bindings |

## Engineering evidence

The repository research recorded 243 passing engine tests, five SDK conformance programs and native HTML rendering experiments. On four synthetic documents, optimized warm median render times ranged from 1.81 to 3.33 ms on an Apple M4 Pro. These are internal measurements, not independently reproduced benchmarks or visual fidelity results.

The inspected engine has a tested signing path but does not yet establish full signature verification, certificate trust, revocation or timestamp validation. Encrypted PDF processing and formal PDF conformance are not claimed. Product final testing is a separate status from engine feature coverage.

## Research collection

- [Strict PDF parsing and the cost of repair](/blog/pdfshield-strict-parsing/) — A document reader must decide whether malformed input is recoverable or whether the entire operation fails.
- [Byte preservation in incremental PDF updates](/blog/pdfshield-incremental-invariants/) — The relationship between object replacement, cross-reference history and immutable byte prefixes.
- [Cryptographic integrity is not certificate trust](/blog/pdfshield-signature-trust/) — Separating byte coverage, CMS verification, modification policy and trust.
- [Memory ownership across six PDF engine hosts](/blog/pdfshield-ffi-ownership/) — A shared native boundary for five language SDKs and WebAssembly.
- [Rendering HTML to PDF without a browser](/blog/pdfshield-native-html-rendering/) — Native layout, painting and a controlled timing study.
- [Document generation and signing inside CRM workflows](/blog/pdfshield-crm-document-workflows/) — A product architecture for connecting document lifecycle events to business records.
- [Revision-aware validation of PDF signatures](/blog/pdf-incremental-updates/)

## Product status

The SaaS platform and developer SDKs are scheduled for public release within days, subject to final testing. Developers will be able to integrate the native engine into their own applications independently of the SaaS platform. Pricing, distribution links and marketplace availability will be announced at release.
