---
layout: post
title: "Revision-aware validation of PDF signatures"
description: "A validation procedure for signed PDF revisions, incremental updates and certificate evidence."
archive_order: 10
---

## Abstract

A PDF signature authenticates a sequence of bytes, not an abstract document. Incremental updates allow the visible document to change while those bytes remain intact. This note specifies a separation between revision reconstruction, cryptographic verification and modification policy. 

## 1. Problem statement

A parser normally resolves indirect objects using the latest cross-reference information. A signature validator cannot simply reuse that view. An object referenced by a signed page may have been replaced in a later revision. Rendering the latest revision while reporting the validity of an earlier one can give a misleading result.

The validator needs to answer three independent questions: which revision was signed, whether its signature is authentic, and whether subsequent modifications are acceptable.

## 2. Input and output

The input consists of immutable file bytes, a signature identifier, a trust configuration and a modification policy. The output should preserve separate results rather than collapse them into a Boolean.

```text
ValidationResult
  signed_revision_end: integer
  byte_coverage: valid | invalid | unsupported
  cryptographic_signature: valid | invalid | indeterminate
  certificate_trust: trusted | untrusted | indeterminate
  later_changes: none | permitted | prohibited | indeterminate
  diagnostics: list
```

An unsupported feature must not be treated as a successful validation.

## 3. Revision reconstruction

Start from the final startxref pointer. Parse the cross-reference table or stream and follow Prev offsets. Hybrid-reference documents require handling XRefStm according to the PDF specification. Reject out-of-range offsets and cycles. Apply explicit limits to chain depth, decoded stream size and object count.

Construct a revision-specific object resolver. For a given revision, a newer entry supersedes an older entry for the same object number; free entries must also suppress older definitions. Object streams and generation numbers require their own handling. The resolver must not accidentally consult a later revision.

A practical implementation can retain a persistent index or construct revision views on demand. Copying the complete index for every revision simplifies reasoning but may be expensive for large files with many updates.

<figure class="technical-figure">
  <img src="/assets/diagrams/pdf-incremental-updates.svg" alt="Signed revision and incremental update" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. Byte coverage excludes the signature container; later revisions lie outside the signed range.</figcaption>
</figure>

## 4. Byte coverage

For the common detached signature profile, ByteRange contains two offset-length pairs. The following is an illustrative layout, not a complete PDF:

```text
[0, 4000, 12000, 8000]
signed bytes: [0,4000) + [12000,20000)
excluded:     [4000,12000)
revision end: 20000
current file: 24000 bytes
```

The final 4000 bytes are not authenticated by this signature. Validate offsets and lengths using checked arithmetic. Require ordered, non-overlapping ranges and verify that the excluded region corresponds to the actual serialized signature contents under the supported profile. A gap containing unrelated document data is unacceptable.

The revision boundary must be established from the document structure, not inferred solely from a number supplied by the signature dictionary.

## 5. Verification procedure

```text
parse bounded revision chain
locate signature in its revision-specific object view
validate byte coverage against that revision
stream covered ranges into the digest
verify signature container and signed attributes
evaluate certificate chain and time evidence
compare signed and subsequent revision views
evaluate modification policy
return independent results and diagnostics
```

For CMS signatures, the verification procedure depends on the signature profile and signed attributes. Hashing the ranges and comparing an arbitrary field in the container is insufficient.

## 6. Modification policy

A later revision may add a signature or fill an allowed form field. It may also replace a page content stream, alter a field appearance or change an action. Comparing only the number of changed objects does not distinguish these cases.

DocMDP and FieldMDP permissions, where applicable, must be interpreted against the relevant signed revision. A conservative validator should report indeterminate when it cannot classify a change. A renderer and a validator must agree on object resolution; otherwise a valid report can accompany an unexpected visual representation.

## 7. Trust and time

Cryptographic integrity is distinct from certificate trust. Path construction, key usage, revocation evidence and timestamp verification require explicit policies. A claimed signing time is not equivalent to a trusted timestamp. Network failure while retrieving revocation information must not silently become a positive trust decision.

## 8. Test plan

| Fixture | Expected property |
|---|---|
| Signed revision without updates | Correct byte coverage |
| Later permitted form update | Earlier signature remains verifiable; policy evaluated separately |
| Later page replacement | Change reported independently of cryptographic validity |
| Overlapping or overflowing ranges | Rejected |
| Cyclic Prev chain | Bounded failure |
| Cross-reference stream and object stream | Revision-specific resolution |
| Missing revocation evidence | Explicit trust uncertainty |

Use independently produced documents and differential tests. Fuzz offsets, lengths, stream filters and revision chains. 

## 9. References

- ISO 32000, [PDF specification resources](https://pdfa.org/resource/iso-32000-pdf/).
- [RFC 5652 — Cryptographic Message Syntax](https://www.rfc-editor.org/rfc/rfc5652).
- [RFC 5280 — Internet X.509 PKI](https://www.rfc-editor.org/rfc/rfc5280).
- [RFC 3161 — Time-Stamp Protocol](https://www.rfc-editor.org/rfc/rfc3161).

Related project: [pdfShield](/projects/pdfshield/).

## Further distinction: CMS and document semantics

RFC 5652 (2009) defines a general syntax for cryptographic protection of content. It permits signed attributes and nested protection structures. It does not define PDF revision semantics. A CMS verifier therefore cannot, by itself, establish whether a later PDF modification is permitted. The document-specific policy layer is necessary even when the underlying signature container is valid.

Reference: [Housley, Cryptographic Message Syntax, RFC 5652 (2009)](https://www.rfc-editor.org/rfc/rfc5652).


## Byte-range execution trace

<figure class="technical-figure"><img src="/assets/diagrams/pdf-byte-offsets.svg" alt="PDF byte offsets" width="720" height="160" loading="lazy"><figcaption>Figure 2. Half-open intervals of the illustrative signed file; widths are schematic.</figcaption></figure>

The first digest update consumes 4000 bytes, the second consumes 8000 bytes. Total authenticated input is 12000 bytes. The 8000-byte signature gap is excluded and the 4000-byte later revision is outside the signed revision. A streaming implementation need not allocate a concatenated 12000-byte buffer. These counts describe the example, not a real signature verification result.

## Reproducing the numerical example

The [reference checks](https://github.com/ilstarno/ilstarno.github.io/blob/main/examples/reference_checks.py) use Python 3 and the standard library. Run `python3 examples/reference_checks.py` from a checkout of the website repository. These checks reproduce the arithmetic in the papers; they do not benchmark the engines or validate real PDF signatures.

## Object identity across revisions

Consider object 12, generation 0, at offset 800 in the signed revision. A later cross-reference section maps the same object number and generation to offset 21000. Resolving object 12 in the signed view must return the first definition; resolving it in the current view returns the second. The object identifier alone is insufficient as a cache key. A revision identifier must be part of the lookup context.

A cache keyed only by object number can contaminate historical rendering with later objects. A useful regression test resolves the same object in alternating revision order and checks that the result remains stable. The test should also cover free entries and compressed objects. This is a correctness property independent of cryptographic verification.

## Bounded parsing

Cross-reference offsets, stream lengths and object counts originate in the document and must be treated as untrusted. A parser can use checked addition for offset plus length, cap decompressed output and track visited references. Resource limits should be expressed in diagnostics so that an unsupported document is distinguishable from a malformed signature. The verification result must not silently convert either condition into success.
