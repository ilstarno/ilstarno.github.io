---
layout: post
title: "Cryptographic integrity is not certificate trust"
description: "Separating byte coverage, CMS verification, modification policy and trust."
archive_order: 32
---

## Abstract
A digital signature is not a single Boolean property. Integrity, permitted modifications, certificate trust, revocation and regulatory classification require distinct checks.

## ByteRange and CMS
A PDF signature reserves space for its signature value and records the covered byte ranges. The digest is calculated over the final covered bytes after the range offsets have been filled in. CMS SignedData carries the signature material.

## Independent experiment
A synthetic file contains 9,035 bytes: 736 bytes before the reserved signature value, 8,194 bytes in the excluded region, and 105 bytes afterward. The covered content totals 841 bytes. An ephemeral P-256 key and SHA-256 were used. OpenSSL verified the detached signature with certificate verification disabled; changing a covered byte caused verification to fail.

## Engine boundary
The research recorded a P-256 signing path exercised through tests and independently checked with OpenSSL. The inspected engine does not perform complete signature verification, certificate-chain validation, revocation checking or trusted timestamping. Structural validation is not signature verification. No PAdES or legal classification follows from this experiment.

## References
- [RFC 5652: CMS](https://www.rfc-editor.org/rfc/rfc5652)
- [RFC 5280: PKIX](https://www.rfc-editor.org/rfc/rfc5280)
- [RFC 3161: Time-Stamp Protocol](https://www.rfc-editor.org/rfc/rfc3161)

[ pdfShield research collection](/projects/pdfshield/).
