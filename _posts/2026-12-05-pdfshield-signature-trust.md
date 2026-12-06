---
layout: post
title: "Cryptographic integrity is not certificate trust"
description: "Separating byte coverage, CMS verification, modification policy and trust."
archive_order: 32
---

A signature on an ordinary piece of paper presents a difficult question about identity before it presents a difficult question about mathematics. Someone has to decide whether the mark belongs to the person whose name appears beside it, whether that person had authority to make the declaration, and whether the declaration refers to the sheet now being examined. A digital document does not eliminate those questions. It introduces an extraordinarily precise mechanism for answering one of them and creates the temptation to treat that answer as a substitute for all the others.

Consider a signed approval that arrives at two organizations. Both possess exactly the same bytes. Both can establish that a mathematical relationship holds between the message and a particular public key. One accepts the certificate because it recognizes the issuing authority; the other does not. Neither has necessarily made a cryptographic error. The difference lies in a decision that is not encoded in the document: what constitutes acceptable evidence for this transaction?

This distinction matters particularly in document infrastructure because the result of a validation operation can become the input to something far more consequential than displaying a signature icon. An approval might release a shipment, establish a contractual obligation or close a controlled administrative procedure. A simplistic validity flag collapses questions that have different evidence, different owners and different failure modes into a single answer. The resulting architecture is difficult to audit because even a correct rejection says remarkably little about the reason for rejection.

## Where the evidence actually begins

Before deciding anything about a signer, a PDF validator needs to establish what was signed. A file is a sequence of bytes with an internal mechanism for locating objects. The page presented to a reader is a construction obtained by resolving those objects; it is not the direct input to the signature algorithm.

A conventional detached PDF signature records byte ranges in its signature dictionary and stores the encoded cryptographic object in a reserved region. The offsets must already have their final values when the covered content is hashed. Otherwise inserting the completed offsets would change the very input that the signature authenticates.

Suppose a particular file contains a range array of four integers, representing two offset-length pairs. For the common arrangement beginning at zero, the verifier reads the first interval, skips the signature container and then reads the second interval. The order of concatenation matters; the bytes are not interpreted as characters, normalized or extracted as page text. A range reader can stream those segments into a digest calculation without ever assembling a second full-size copy of the document.

That is the easy part. A production parser must also establish whether the ranges are meaningful for the actual PDF revision. Integer arithmetic must be bounded, offsets must be checked against file length, and the excluded region must correspond to the intended signature value rather than an arbitrary hole. The fact that some selected bytes happen to produce a verifiable signature is not enough to show that the document has the expected coverage. The [published corrections to ISO 32000-2, clause 12](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html) are relevant to this structural layer. The [revision-aware validation essay](/blog/pdf-incremental-updates/) develops the separate problem of later incremental updates.

A useful way of thinking about this is to distinguish the physical evidence from the interpretation of that evidence. Two implementations can hash the same bytes and still disagree about which logical revision is represented by a complex or inconsistent object graph. For that reason, the output of a permissive document repair operation should never silently replace the original evidence used by the signature validator. Repair can be an excellent way to recover a readable document; it is not a way to establish what its earlier author authenticated.

## The mathematical statement and its limits

The Cryptographic Message Syntax defined by [RFC 5652, sections 5.3–5.6](https://www.rfc-editor.org/rfc/rfc5652.html#section-5.3) supplies a container in which a signature, identifiers, attributes and optional certificates can travel together. In the signed-attributes case there is an important additional relationship: the recipient derives a digest from the actual content, checks it against the appropriate attribute and verifies the signature over the specified attribute encoding. Accepting an attribute merely because it contains a plausible digest would defeat the purpose of independently verifying the message.

There is consequently a distinction between the content digest and the input to the public-key verification operation. Calling both simply the signature hash obscures an important implementation boundary. A document engine should be able to show which content was fed into the first operation and which encoded information was fed into the second.

Mathematical verification establishes a relationship involving the selected public key under the relevant algorithm. It does not establish how that key was controlled. A name written into a certificate is not an independent proof of the identity associated with the key. An attacker can generate a key pair and a certificate with an arbitrary subject name without doing anything mathematically invalid. A self-signed certificate can also be perfectly legitimate when a relying party has established trust in it through a separate mechanism. The difficulty is not self-signature itself, but the provenance of the trust decision.

This is why including a certificate in a signature container has two different practical meanings. The certificate can help a recipient find the verification key and can help construct an evidence chain. It cannot, simply by being included in the untrusted message, determine which public authorities the recipient recognizes. Otherwise every sender would be allowed to define the conditions under which the receiver must trust them.

A cryptographic library may expose these operations separately or combine them under a convenience interface. Either approach can be reasonable, but the application has to preserve the distinction in its result. When certificate validation is intentionally disabled for an integrity check, the output should not be indistinguishable from a result obtained under a complete relying-party policy.

## Trust is an input rather than a discovery

A certification path can be pictured as a sequence of claims made by different keys, connecting an end entity to an authority already recognized by the verifier. The word already is important. The chain cannot establish its own ultimate authority without some decision outside that chain.

[RFC 5280, sections 6.1 and 6.2](https://www.rfc-editor.org/rfc/rfc5280.html#section-6.1) treats the trust anchor as an input to path validation. It also distinguishes the validity of a path from additional restrictions imposed by a particular application. This gives us a much better model for an enterprise document verifier than the notion of a universal certificate validity bit.

There are in fact two problems here. Finding a candidate path is a search problem. Evaluating a proposed path is a policy-constrained verification problem. Issuers can have multiple certificates, cross-certification can create alternative routes to trusted authorities, and locally available certificates can differ between installations. A path-building implementation therefore needs bounded search, deterministic diagnostic behavior and a way to retain the particular chain on which its decision was based. Failure to find a chain under one collection of inputs need not imply that no suitable chain exists anywhere.

A trust store is not an ordinary set of public keys that should be synchronized indiscriminately between unrelated applications. A certificate suitable for one private infrastructure may be unacceptable to another. A web client, a document signing system and an internal device management system can operate under different trust relationships even when they use the same underlying public-key formats.

There is also a difference between trust in an issuer and the uses for which the issued certificate is accepted. A verifier may apply restrictions derived from key usage, extended key usage, certificate policies or explicit rules of the receiving institution. The validity of a signature under the certificate's public key does not imply permission to use the certificate in every protocol.

A simple example illustrates the distinction. An internal document service and an external customer can agree that a signature is mathematically intact, while the customer does not accept the company's private issuer. Replacing the customer trust store with the private issuer would make the validation pass but would not resolve whether the customer had authorized that change. The configuration would have become an undeclared change to the business contract.

## An experiment with an actual signed PDF

To separate these variables, a small PDF 1.7 fixture was constructed with one page, an invisible signature widget and a detached CMS signature. The visible page text was deliberately trivial: APPROVED. Two independent temporary certificate authorities were generated, along with a short-lived P-256 signing certificate issued by the first authority. The leaf was restricted to digital signatures and the email-protection extended key usage so that the purpose check could be varied explicitly.

The experiment used OpenSSL 3.5.5 and pypdf 5.9.0. The PDF has seven indirect objects and a conventional cross-reference table. Its final byte ranges were filled before CMS generation, and the resulting DER encoding was placed in the reserved hexadecimal region without altering the length of the file. A strict pypdf reader recovered the signature field, the ranges and the encoded bytes and extracted the expected page text.

The physical layout was as follows:

| Region | Offset | Length in bytes |
| --- | ---: | ---: |
| First covered segment | 0 | 717 |
| Excluded hexadecimal container including delimiters | 717 | 16,386 |
| Second covered segment | 17,103 | 236 |
| Total file | 0 | 17,339 |

The signature therefore covers 953 bytes in this particular file. The disproportionately large reserved region is an intentional convenience of the synthetic fixture, not a recommendation for production document sizing.

The [OpenSSL CMS command documentation](https://docs.openssl.org/3.5/man1/openssl-cms/) distinguishes skipping certificate verification from skipping message-signature checks. The [verification options](https://docs.openssl.org/3.5/man1/openssl-verification-options/) also allow control over the trust store, reference time and intended use. These interfaces made it possible to repeat verification with identical document bytes and change only the relevant external assumptions.

| Case | Observed outcome |
| --- | --- |
| Signature verification without certificate validation | Accepted |
| Issuing root explicitly trusted | Accepted |
| Unrelated root explicitly trusted | Rejected |
| Issuing root trusted, TLS server purpose requested | Rejected |
| Issuing root trusted, reference time after leaf expiration | Rejected |
| Covered page text changed to REJECTED, certificate verification disabled | Rejected |

All six outcome assertions passed. The certificate purposes used here belong to OpenSSL's verification interface: the default S/MIME signing check provides a useful experimental control, not a definition of the certificate policy that every PDF validator must adopt. The time case was performed with a reference time two days after generation, against a leaf valid for one day and a root valid for thirty.

The most revealing property of this result is that the first five operations use the same signed bytes. The change in verdict originates entirely outside those bytes. In the sixth case the visible text was replaced with another string of the same length, leaving the offsets unchanged. The altered document remained readable by pypdf, but the detached CMS check failed.

The executable experiment and captured output are retained with the editorial engineering records. It is a targeted test of an actual PDF's byte coverage and detached CMS verification, not a claim of full PAdES conformance. The CMS verifier uses the DER file that is checked against the embedded signature bytes. It does not independently discover or validate arbitrary PDF signature dictionaries. Neither a revocation service nor an external timestamp authority participates in the experiment.

## Time is part of the proposition

The statement that a certificate is expired is often interpreted as if it meant that every document ever signed using it has become invalid. This would make long-lived records almost impossible to manage. But the opposite interpretation, that an authenticated historical signature remains acceptable forever simply because its digest still matches, is equally problematic.

Certificate validity is about a reference time. An institution examining a historical signature needs to distinguish the moment the signature is claimed to have been produced, the time at which independent evidence establishes its existence and the time at which a new validation decision is made. These are not interchangeable.

A signed signing-time attribute can protect the integrity of the signer's own declaration of time. It does not independently establish the accuracy of the signer's clock. A trusted timestamp is useful precisely because it introduces an additional source of evidence. [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161.html) describes a protocol for obtaining evidence that a datum existed by a given time. The timestamp authority has its own identity, key, policy and validation requirements. Its assertion is about an imprint, not about the business meaning of the document represented by that imprint.

Suppose a certificate expires on a Friday and a record is first presented on Monday. A verifier that knows only the presentation time cannot necessarily distinguish a signature made on Thursday from one made on Sunday. If reliable evidence establishes that the signature already existed on Thursday, the historical validation question changes. That still leaves the problem of whether the relevant certification path and revocation evidence supported its use at the applicable time.

One of the difficult architectural decisions in archival systems is what to preserve in anticipation of this future question. Retaining only the message and certificate may be insufficient if the issuer's historical revocation information disappears. Retaining every online response indefinitely may be expensive and may collect information unrelated to the particular record. The appropriate unit of preservation is a documented evidence set whose relevance to the validation decision can be demonstrated.

The record must also distinguish historical acceptance from a newly computed result. It is legitimate to state that a document was accepted under a specific policy at an earlier time, while a current assessment using different evidence reaches a different conclusion. Rewriting the old result to match the new one would erase an important institutional fact.

## Revocation and incomplete information

Revocation introduces another problem that cannot be resolved by repeating the signature calculation. A certificate may have been withdrawn because a key was compromised, an affiliation changed or an issuing authority discovered a problem. The signed document does not automatically change when this happens.

A certificate revocation list and an online certificate status response are assertions produced within a certification infrastructure, with their own authenticity and time requirements. They are not anonymous Boolean values that an application can accept without context.

[RFC 6960, section 2.2](https://www.rfc-editor.org/rfc/rfc6960.html#section-2.2) is especially useful here because its definition of a positive response is deliberately narrower than many application interfaces suggest. A favorable OCSP status does not by itself establish that a certificate was issued, was within its validity period, or was appropriate for the transaction. The response has to be interpreted together with the issuing infrastructure, the authorized responder and the temporal context.

The operational question is what to do when no satisfactory revocation evidence is available. A strict policy can refuse to proceed. A more permissive policy can allow limited operations while recording that the evidence is missing. These approaches address different institutional requirements. For a high-consequence authorization, the risk of accepting an unsupported claim may outweigh the availability cost. In a read-only archive, denying access to all documents during a network failure could be disproportionate, provided the interface does not pretend that a complete validation occurred.

What should never happen is for an unavailable network service to be translated silently into an assertion that the certificate was not revoked. That transformation converts a missing fact into a positive fact. The difference is essential both to auditability and to later investigation.

## The verdict belongs to the policy

A useful validation interface returns a structured explanation rather than making the cryptographic subsystem decide the entire transaction.

| Layer | Question | Example evidence |
| --- | --- | --- |
| Structure | Is the signature associated with a coherent revision? | Parsed dictionary, offsets and revision boundaries |
| Integrity | Do the covered bytes authenticate under the identified key? | Digest and signature checks |
| Identity | Is the key bound to an acceptable certificate path? | Selected path and configured trust anchor |
| Time | What relevant time can be established? | Timestamp evidence and reference time |
| Revocation | What status evidence supports that time? | Authenticated CRL or OCSP evidence |
| Modifications | Does the current revision respect the applicable restrictions? | Historical and current document comparison |
| Authorization | Is the identified party entitled to this action? | Application rules and independent authority records |

These layers are not a simple mandatory sequence. A verifier might calculate integrity before path building to avoid expensive network operations for obviously damaged input. It might inspect a document's modification restrictions while obtaining certificate information asynchronously. The critical property is not the execution order but the preservation of the dependencies between evidence and conclusions.

Consider a validator that caches results by document hash. This seems efficient because the signature does not change when the same file is uploaded again. But certificate acceptance can depend on the trust store, the policy version, the reference time and newly available revocation evidence. A cache keyed only by the document hash can accidentally serve an old authorization result in a new context.

There is no need to abandon caching entirely. Content digest computation and suitably defined cryptographic verification results can be reused under stable inputs. Policy-dependent outcomes require keys that represent their actual inputs and freshness constraints. Separating these records also gives the application a useful way to explain what was reused and what was reevaluated.

The same reasoning applies when there are multiple signatures. A document-level verdict might require every applicable signature to be intact, or require a particular approval associated with a designated role. A signature that is valid on an earlier revision cannot be automatically treated as authenticating an unrelated later decision. The application needs an explicit rule describing which approvals matter and how they relate to the state of the record.

## From cryptographic evidence to institutional responsibility

A certificate and signature are evidence that can participate in a legal or administrative process; they do not replace the process. The fact that a private key was used does not alone determine whether its operator acted on behalf of a company, whether a particular document was approved under an internal delegation, or what legal classification applies. Those questions require the relevant institutional and regulatory framework, not simply a different hash algorithm.

This matters because the economic and organizational benefits of digital signatures arise from being able to delegate verification across systems. Delegation is successful only when the boundaries of responsibility are explicit. The document engine should be able to explain its structural and cryptographic findings. The trust infrastructure should explain the identity evidence on which it relies. The workflow should identify the business authorization it requires. Conflating these responsibilities creates a system in which each subsystem can assume that another has already performed the decisive check.

A well-designed validation record therefore serves a purpose that a green icon cannot. It makes a decision reconstructible. It identifies the document revision, the verification key, the evidence and policy versions, the relevant time and the unresolved questions. It enables a future reader to distinguish a failure of mathematics from a failure of trust, a missing response from a known revocation, and a valid historical signature from authorization for a present transaction.

The enduring value of digital signatures is not that they permit a machine to declare a document trustworthy in the abstract. It is that they allow a particular part of an otherwise complicated argument about trust to be tested with unusual precision. Engineering should preserve that precision instead of spending it on a conclusion the mathematics cannot support.

## References

- [ISO 32000-2:2020 published corrections, clause 12](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html).
- [RFC 5652: Cryptographic Message Syntax](https://www.rfc-editor.org/rfc/rfc5652.html), particularly sections 5 and 11.
- [RFC 5280: Internet X.509 PKI certificate and CRL profile](https://www.rfc-editor.org/rfc/rfc5280.html), section 6.
- [RFC 3161: Time-Stamp Protocol](https://www.rfc-editor.org/rfc/rfc3161.html), sections 1–2.
- [RFC 6960: Online Certificate Status Protocol](https://www.rfc-editor.org/rfc/rfc6960.html), sections 2 and 4.
- [OpenSSL 3.5 CMS command](https://docs.openssl.org/3.5/man1/openssl-cms/) and [certificate verification options](https://docs.openssl.org/3.5/man1/openssl-verification-options/).

[ pdfShield research collection](/projects/pdfshield/).
