---
layout: post
title: "Electronic seals and the identity of a business document"
description: "Separating cryptographic integrity, organizational identity and authorization."
archive_order: 70
---

A business can issue a document without asking an individual to sign each instance. Electronic seals address this distinction: they can associate origin and integrity with a legal person rather than express the personal signature of a natural person.

## The cryptographic boundary

PDF signatures and seals can use the same underlying byte coverage and CMS structures. The document digest establishes which bytes are protected. The certificate and applicable trust framework establish the identity associated with the cryptographic operation.

The distinction cannot be inferred from the appearance of a stamp on the page. A visible company logo is not cryptographic evidence.

## Authorization is a separate concern

Consider an automated invoice service. A valid organizational seal does not by itself establish that the invoice amount was approved under the company's business rules. The issuing system must bind the authorized data and document revision to the sealing operation.

The useful architecture separates document generation, approval, cryptographic operation and subsequent verification. This allows the enterprise to automate document issuance without confusing possession of a signing key with permission to issue arbitrary documents.

pdfShield brings signatures and electronic seals into the document engine's broader processing model.

References: [RFC 5652](https://www.rfc-editor.org/rfc/rfc5652), [eIDAS regulation](https://eur-lex.europa.eu/eli/reg/2014/910/oj).

[More about pdfShield](/projects/pdfshield/).
