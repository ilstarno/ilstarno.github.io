---
layout: post
title: "Revision-aware validation of PDF signatures"
description: "A validation procedure for signed PDF revisions, incremental updates and certificate evidence."
archive_order: 10
---

A document may have an impeccable cryptographic signature and still be the wrong document to approve. This is not a defect in public-key cryptography. It follows from the way PDF represents change: an incremental update can preserve the physical bytes of an earlier document while altering the logical document obtained by resolving its current objects. The preservation of the past, which makes successive signatures possible, also makes historical interpretation a necessary part of signature validation.

Consider a drawing approved by an engineer, subsequently countersigned by a reviewer and eventually archived with certificate evidence. Each participant has a different reason to retain the earlier file. The engineer needs evidence of the drawing originally approved; the reviewer needs evidence of the state at the time of the second signature; the archivist needs material with which to evaluate both signatures years later. Requiring every modification to invalidate every earlier signature would defeat the purpose of that workflow. Conversely, treating an earlier successful signature as an endorsement of everything now visible would misrepresent its scope.

The interesting problem is therefore not simply how to calculate a digest. It is how to construct a defensible account of a document's history from a sequence of bytes, cryptographic assertions and rules governing modification. Those are three kinds of evidence, and none can replace the other two.

## The physical file and the logical revision

An ordinary database record can be identified independently of its current physical location. PDF indirect objects exhibit a related distinction. An object reference identifies a numbered object and generation, but the representation of the object belongs to a particular document state. The cross-reference information tells the reader how to find the representation applicable to that state.

Incremental saving exploits this distinction. Instead of rewriting the original file, a writer appends new or changed representations and the information needed to resolve them. Previously written bytes remain physically present. In a reader's current view, some of those bytes may no longer be authoritative. The later cross-reference information determines which representation of a changed object is applicable.

ISO 32000-2:2020 describes this file structure in clause 7.5; the [published corrections to that clause](https://pdf-issues.pdfa.org/32000-2-2020/clause07.html) are worth consulting alongside the specification. A cross-reference table is not the only representation a parser needs to understand. Cross-reference streams, compressed objects and hybrid-reference files complicate the relationship between a logical object and its storage. A resolver that treats every cross-reference entry as a direct file offset will fail on an ordinary compressed document, without any involvement of signatures.

The structural consequence of incremental saving can be expressed through a small example:

| Logical reference | Revision A | Revision B |
| --- | --- | --- |
| Drawing description | Original definition | Original definition |
| Review field | Empty | Completed |
| Signature field | First signature | First signature |
| Second signature field | Not present | Reviewer signature |

This is a conceptual object model, not a serialized PDF. It illustrates that revision B inherits material from A but is not identical to it. A signature made in A cannot authenticate the new review field in B. Equally, the first signature need not be destroyed by the addition of the reviewer's signature.

A useful abstraction is an immutable view: a revision identifier, its physical extent, the applicable cross-reference information and a root from which the document graph can be traversed. An indirect object resolved through that view must have the same meaning regardless of whether the reader was previously displaying another revision. This requirement is stronger than saying that the parser can find the object.

A cache keyed by object number alone loses the relevant context. Even when the object number and generation are unchanged, the applicable definition can differ. A cache for historical validation needs an immutable source identity and enough revision context to distinguish definitions. An implementation may share decoded content where it can establish that the underlying definition and interpretation are identical. It must not assume that the numerical identifier alone supplies that proof.

## What the signature actually covers

In the familiar detached PDF signature arrangement, the signature dictionary describes which bytes participate in cryptographic verification. The signature value itself is excluded from that calculation: a signature cannot contain its own final value as an input to an ordinary digest without creating a circular dependency.

There is a further distinction between the excluded signature container and material that lies beyond the end of the signed revision. The former is an intentional part of the signature representation; the latter belongs to a different physical extent. Conflating them destroys the ability to explain what has been authenticated.

The [ISO 32000-2 corrections to clause 12.8](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html) provide important context for the scope of a signature in a multiply signed document. Validation must associate byte coverage with the incremental update in which the signature was introduced. The particular syntax and requirements depend on the signature profile, so a verifier should make its supported profiles explicit rather than silently accept any arrangement that produces a matching digest.

For reasoning about a supported detached arrangement, consider a deliberately abstract file of 24,000 bytes containing a signed revision of 20,000 bytes:

| Interval (end exclusive) | Length | Role |
| --- | ---: | --- |
| 0–4,000 | 4,000 | Authenticated input |
| 4,000–12,000 | 8,000 | Signature container reservation |
| 12,000–20,000 | 8,000 | Authenticated input |
| 20,000–24,000 | 4,000 | Later revision |

The verifier processes 12,000 bytes of authenticated input. It does not need to construct a temporary 12,000-byte concatenation; a streaming digest preserves the logical sequence while consuming bounded memory. These are arithmetic quantities, not measured signature performance.

The boundary at 20,000 has to be justified by the structure of the file, independently of the claim made in the signature dictionary. More broadly, arithmetic validation and structural validation should cooperate. Integer overflow, references outside the source extent and overlapping intervals are reasons to reject an interpretation. A structurally unsupported but otherwise bounded representation deserves a different diagnostic from a corrupt representation. The latter distinction matters operationally: the first may require a more capable implementation, whereas the second may require a replacement copy of the document.

Once the byte stream has been established, the cryptographic work begins. [RFC 5652, sections 5.3–5.6](https://www.rfc-editor.org/rfc/rfc5652.html#section-5.3), specifies the relationship between detached content, the signer information and signed attributes in Cryptographic Message Syntax (CMS). It is insufficient to find a digest inside a container and compare it with the document digest. Depending on the encoding, the verifier must also authenticate the attributes through which the signer binds that digest to the signature. The content type and applicable algorithms participate in the interpretation. A generic CMS library is useful precisely because it can undertake this work without inventing PDF-specific rules.

## An experiment isolating cryptographic integrity

A small experiment with OpenSSL 3.5.5 makes the boundary between the cryptographic component and its caller concrete. An ephemeral self-signed test certificate was generated in a temporary directory, and an artificial text message was signed using detached CMS with SHA-256. Verification was then attempted against the original message, a modified message and a message with additional text. A fourth run explicitly configured the test certificate as trusted.

| Verification input | Result |
| --- | --- |
| Original message, integrity check only | Accepted |
| Modified message, integrity check only | Rejected |
| Message with additional text, integrity check only | Rejected |
| Original message, test certificate explicitly trusted | Accepted |

The first three runs intentionally omitted certificate trust verification in order to isolate the cryptographic comparison. The fourth used a local test trust anchor. The experiment does not represent a PDF signature validator, assess any commercial product or establish the identity of a real signer.

The observation is nevertheless valuable. The CMS verifier has no knowledge of PDF object resolution, revision boundaries, pages or annotations. It authenticates the input presented by its caller. If the surrounding application supplies the bytes associated with a historical revision, the result concerns that revision. The cryptographic library cannot tell the caller whether it has selected the appropriate history. That obligation belongs to the PDF layer.

This division offers a more useful architectural boundary than bundling parser, signature verification and application acceptance into one function. It also makes testing easier. A test for the CMS layer can be constructed without a document renderer. A test for the revision resolver can be conducted without a private signing key. A complete validation test has to bring those components together, but the results of individual tests should remain visible rather than disappear into a single integration verdict.

## A history is not just a collection of changed objects

It is tempting to compare two cross-reference indexes, report the number of changes and declare the document acceptable if the count is small. The numerical result is easy to compute and easy to explain. It is also a poor measure of the significance of a change.

A document's meaning depends on relationships between objects. A page can refer to resources shared with other pages. A form field can have widgets and appearances. A change in a shared resource can have consequences for a large portion of the document, even though only a small number of object definitions have changed. Conversely, a writer may create numerous new administrative objects without changing any page content.

The comparison therefore needs to consider both the graph and the role of the objects within that graph. Identifying a changed stream is the beginning of an investigation, not its conclusion. A useful analysis determines how that stream is reached and what function it performs in the document. Different traversals may be needed for page content, forms, annotations, embedded material and actions. Unknown extensions can defeat a classifier that has assumed every object is understood.

There are at least three approaches to this problem, each with a different cost.

A purely structural comparison has the advantage of being reproducible and relatively inexpensive. It can preserve evidence even when a rendering engine is unavailable. Its weakness is that it must understand the consequences of relevant relationships and cannot infer all semantic effects from local changes.

A visual comparison provides evidence of differences between rendered pages. It can be especially useful to the human reviewer, because the discrepancy can be located on the actual drawing or contract. But identical rendered pages do not establish equivalent document behavior. Attachments, navigation, hidden form state and other nonvisual features may differ. Rendering also depends on fonts, color handling and the selected implementation. A visual comparison is evidence about a defined rendering procedure, not an exhaustive equivalence proof.

A restricted workflow can substantially reduce the problem. If an application generates documents with a narrow set of features and permits only well-defined operations after certification, the validator has a smaller semantic domain to classify. This is attractive in controlled document systems. Its disadvantage is reduced interoperability with documents produced elsewhere. The application must say when a file falls outside the supported domain rather than confuse its own operating profile with the general PDF specification.

The most defensible approach combines these perspectives: retain structural evidence, classify modifications according to the applicable policy, and present visual or textual differences where they can help a reviewer. None of these steps should cause the cryptographic result for an earlier revision to be silently rewritten.

## Certification and the permission to change

An approval signature and a certification signature do not carry identical document-level obligations. PDF certification can establish modification constraints using the DocMDP mechanism; FieldMDP addresses restrictions on form fields. These structures are part of the document-specific interpretation, not generic CMS semantics.

The distinction between an apparently ordinary form change and a permitted change deserves particular attention. A form field may contain a value which is visible through its appearance. A validator needs to consider the field and its relevant representation together. It should not assume that the simple identification of a field object establishes the acceptability of every change associated with it.

The opposite mistake is to reject every later update, including one that carries evidence for validating the existing signature. The PDF 2.0 errata for clause 12.8.5.3 distinguish the modifications necessary for document timestamps and the document security store from modifications evaluated under the MDP restrictions. [ETSI EN 319 142-1 V1.3.1, section 5.4.3](https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf#page=16) also discusses the document timestamp in this context. The exemption serves a specific purpose; it is not a general approval of everything else in the same revision.

There is another subtlety in section 5.6.3 of the November 2026 ETSI edition. A document's PDF version can change across revisions, and the conformance assessment of a signature or validation structure belongs to the revision in which it was created. The current catalog is therefore not automatically the appropriate source of version information for every historical signature. This gives a concrete normative reason to make revision-aware interpretation part of the parser interface, rather than leave it to a higher-level convenience function.

The resulting report needs to distinguish a modification that is permitted under the applicable certification policy, one that is prohibited and one that cannot be classified using the available implementation. A document with an approval signature but no applicable certification constraints should not be reported as violating a certification policy that was never established. The surrounding organization may still impose its own acceptance rules. It is important to identify the origin of those rules.

## Trust is a claim about evidence at a time

A signature establishes a mathematical relationship between a public key and authenticated data. The question of whether that key is accepted as belonging to the expected entity is separate. An embedded certificate is a candidate for that assessment; embedding a certificate cannot grant it authority over the verifier's trust policy.

[RFC 5280, section 6](https://www.rfc-editor.org/rfc/rfc5280.html#section-6) describes certification path validation. An application must choose its trust anchors and relevant constraints. Discovering a possible certificate chain is not equivalent to establishing an acceptable path. A document can pass the mathematical check while its signer remains untrusted under the organization's configuration.

Time introduces a further dimension. A timestamp supplied by the signing application has a different evidential status from a trusted timestamp token. [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html) describes a protocol for attesting to the prior existence of data. Establishing the timestamp's own validity involves the timestamping authority's signature, the message imprint and its trust context. The evidence does not establish the truth of the statements inside the document, the signer's authority to make them, or the time at which a person read the document.

A certificate that has expired by the date of a later review need not imply that the signature was unacceptable at an earlier relevant time. But neither should an unverified claimed signing time be used to bypass a trust failure. Historical evaluation depends on the available and applicable evidence. Retrieval failures, uncertain revocation status and unsupported evidence formats have to remain visible.

PAdES baseline levels distinguish successive forms of long-term evidence. The November 2026 [ETSI specification, section 6.1](https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf#page=18), identifies B-B, B-T, B-LT and B-LTA. Broadly, these progress from basic signature requirements to trusted timing evidence, retained validation material and archival protection. The level claimed by a producer is not by itself a verdict from a validator. The retained material must still be examined, and archival protection may need renewal as cryptographic assumptions age.

An archive thus retains more than a collection of successfully opened documents. It retains the material needed to revisit claims, the association between that material and its signatures, and the ability to identify when the evidence is insufficient. The purpose of a validation report is not to promise that all signatures will remain verifiable forever. It is to make the state of the available evidence intelligible.

## The implementation problem: bounded historical views

The simplest revision resolver copies the entire cross-reference index for every revision. This is attractive because the independence of the snapshots is obvious. It can become wasteful for a large document with many small incremental changes.

Suppose an initial index contains N entries and the next R updates replace or add k entries each. In a simplified model where updates only replace existing entries, copying the whole index requires approximately N × (R + 1) entries. An immutable base index with per-revision deltas stores approximately N + R × k entries, ignoring the cost of data structure metadata. With N = 100,000, R = 100 and k = 20, those models give 10,100,000 versus 102,000 stored entries. This is an analytical comparison, not a memory benchmark; real implementations have different entry widths, lookup overheads and allocation behavior.

The delta representation shifts cost from copying to lookup. A naive historical lookup might traverse a long chain of revisions. Periodic materialization, persistent maps or indexing definitions by their validity interval provide alternatives. Workload matters: reviewing one old signature in an archive is different from comparing every intermediate revision in a file with hundreds of updates. The architecture should retain the option to optimize either pattern without changing the meaning of resolution.

A parser must also put explicit limits on work done for untrusted input. The bounds apply to the revision chain, decoded streams, object graph traversal and the memory retained by historical views. A limit reached during classification must not silently turn an unknown modification into a permitted one. Reporting that a file exceeds a configured limit can be operationally inconvenient, but it is much less damaging than claiming to have completed a computation that was abandoned.

These constraints suggest a design in which the resolver has a stable, immutable interface, while caching, indexing and resource accounting remain internal implementation details. The validator uses that interface to associate the signature with a historical document state. The renderer uses the same semantics to display that state. Sharing an interface is not sufficient proof that two components agree, however: alternating requests for different historical revisions is a useful regression test for cache isolation.

## Designing a report that can survive review

A Boolean result is attractive for automated processing. The difficulty arises when the word valid is interpreted as a claim about the entire present document. Instead, the application should preserve the evidence underlying its acceptance decision.

| Question | Evidence to retain |
| --- | --- |
| Which revision is signed? | Revision identity and verified physical extent |
| Is the byte coverage appropriate? | Applicable profile and checked coverage |
| Does the signature authenticate its input? | Cryptographic result and algorithm information |
| Is the signer accepted? | Trust policy, path and validation-time evidence |
| What happened afterwards? | Relevant modifications and their classification |
| Is the current file acceptable? | Explicit application policy and decision |

The final acceptance decision may still be represented by a Boolean in an integration API. The richer result must remain accessible, especially where a decision is disputed or an operational failure has to be retried. A certificate service being temporarily unavailable is not equivalent to discovering that a signature's digest is incorrect. A business process that handles both as a generic failure cannot decide whether to reject a document, request further evidence or wait for a dependency to recover.

Regression testing should independently cover the historical object resolver, cryptographic component, trust policy and modification classifier. A useful fixture collection includes ordinary successive signatures, form completion under an applicable permission policy, changes outside that policy, historical resolution of compressed objects, unavailable revocation evidence and documents near configured resource limits. The expected result must state which layer is being evaluated. Independent readers and validators can provide useful differential evidence, though a disagreement is a starting point for investigation rather than automatic proof that either implementation is correct.

There is a final parallel with ordinary engineering change control. The value of preserving a previous version is not that the previous version becomes the present one. It is that a reviewer can recover what was approved, understand what followed and judge whether the transition was legitimate. A PDF signature validator that preserves these distinctions makes the cryptographic evidence useful. One that erases them in a single green indicator has discarded the very history that incremental updates were designed to preserve.

Related project: [pdfShield](/projects/pdfshield/).

## References

- ISO 32000-2:2020, [PDF 2.0 specification and errata collections](https://pdfa.org/resource/iso-32000-2), clauses 7.5 and 12.8; [published syntax corrections](https://pdf-issues.pdfa.org/32000-2-2020/clause07.html) and [interactive features corrections](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html).
- R. Housley, [RFC 5652: Cryptographic Message Syntax](https://www.rfc-editor.org/rfc/rfc5652.html), sections 5 and 11.
- D. Cooper et al., [RFC 5280: Internet X.509 Public Key Infrastructure Certificate and CRL Profile](https://www.rfc-editor.org/rfc/rfc5280.html), section 6.
- C. Adams et al., [RFC 3161: Time-Stamp Protocol](https://www.rfc-editor.org/rfc/rfc3161.html).
- ETSI, [EN 319 142-1 V1.3.1 (November 2026)](https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf), sections 5.4.3, 5.6.3 and 6.1.
