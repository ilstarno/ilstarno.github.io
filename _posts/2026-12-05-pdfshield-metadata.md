---
layout: post
title: "PDF metadata and the identity of a document"
description: "Why metadata consistency matters in enterprise document pipelines."
archive_order: 73
---

The first thing a document management system learns about an imported file may not be anything written on its pages. It may be a title obtained from the document information dictionary, an identifier extracted from an XML packet or a classification assigned by an upstream business process. The system may act on this information long before a person reads the document. It may associate the file with an existing record, make it searchable, select a retention policy or decide whether the file is eligible for distribution.

These are consequential decisions about material that can be changed without changing a single visible page. The engineering problem is therefore more demanding than reading and writing a collection of descriptive strings. A PDF can contain several independently maintained accounts of what it is. Those accounts may disagree, and none acquires authority merely by being embedded in a document.

There are three questions that deserve separate answers. What does the current document declare about itself? What evidence connects that declaration to an actual source or transaction? And what can still be learned from the physical representation of the file after its current declarations have changed? A system that collapses these questions into a single metadata accessor will have difficulty distinguishing correction from falsification, preservation from disclosure and identity from resemblance.

## Two representations of the same resource

The document information dictionary is part of the traditional PDF object model. Entries such as `/Title` and `/Author` express descriptive information as PDF objects. The dictionary is found through the trailer's `/Info` reference when present. It is distinct from the catalog, which is the root of the current document's principal object hierarchy.

XMP introduces a different kind of representation. A metadata stream associated with the document or one of its components can contain XML encoding structured statements about a resource. The distinction is more substantial than that between two syntaxes for storing identical keys. XMP provides a model for qualified values, arrays and structures; a fixed dictionary of scalar fields does not have the same expressive power.

The published [corrections to ISO 32000-2, clause 14.3](https://pdf-issues.pdfa.org/32000-2-2020/clause14.html#143-metadata) identify metadata streams as the preferred representation in PDF 2.0 and specify UTF-8 encoding for PDF XMP. They also illustrate that an information dictionary can coexist with a metadata stream. A writer must consider the applicable PDF version and any conformance profile rather than assuming that every familiar legacy entry is appropriate in every new file.

[ISO 16684-1:2019](https://committee.iso.org/cms/live/live/en/sites/isoorg/contents/data/standard/07/51/75163.html) separates the XMP data model and serialization from format-specific embedding. Adobe's [XMP specification overview](https://developer.adobe.com/xmp/docs/xmp-specifications/) identifies reconciliation with pre-existing metadata as an explicit concern of the storage specification. This separation is useful architecturally: understanding the PDF container is necessary to obtain the packet, but is insufficient to understand what the packet says.

Consider a multilingual technical manual. The English title is not necessarily interchangeable with a German translation; neither should overwrite the other just because the receiving application's database has a single title column. The [Dublin Core XMP schema](https://developer.adobe.com/xmp/docs/xmp-namespaces/dc/) models titles as language alternatives, creators as an ordered collection and subjects as an unordered collection. Flattening all three into strings destroys different kinds of information in each case.

| Concept | Possible rich representation | Information lost by flattening |
| --- | --- | --- |
| Title | Language alternatives | Which title belongs to which language |
| Creators | Ordered collection | Individual identities and meaningful ordering |
| Subjects | Unordered collection | Separation between classification terms |
| Unknown property | Namespace-qualified structure | Meaning, scope and extension data |

The mapping from a richer representation to a simpler one is generally not reversible. Two packets with identical English titles can have different German titles and creator lists, yet produce the same value in a search index. Reconstructing the packet from that index would require information that the projection discarded. This is not a serialization bug; it is a property of the mapping.

An importer should therefore distinguish the authoritative source representation from the projections created for particular consumers. A normalized title is useful for retrieval, but it is not a substitute for the underlying multilingual property.

## What an incremental change actually changes

A controlled experiment makes the distinction between current metadata and historical storage concrete. A one-page PDF was generated with constant visible text, one synthetic marker in the information dictionary and a different marker in the default-language XMP title. The XMP title also contained a German alternative. The file was then changed through three successive incremental saves and finally rewritten into a separate byte sequence with garbage collection enabled.

The two titles were read independently using pypdf 5.9.0. Page text was checked with both pypdf and PyMuPDF 1.26.7, and each page's raster samples were compared with those of the original in PyMuPDF. The markers were deliberately plain ASCII so that their physical presence could be tested directly. They represent artificial values, not actual confidential information.

| Representation | Current information title | Current XMP default title | Original markers still present in bytes |
| --- | --- | --- | --- |
| Original | PRIVATE_INFO_7Q | PRIVATE_XMP_7Q | Both |
| Information title updated | PUBLIC_TITLE | PRIVATE_XMP_7Q | Both |
| Both titles updated | PUBLIC_TITLE | PUBLIC_TITLE | Both |
| Both metadata sources removed incrementally | Absent | Absent | Both |
| Separate garbage-collected rewrite | Absent | Absent | Neither |

The German alternative survived both title-update operations; it disappeared when the entire XMP stream was removed. All five representations contained the same extractable page text and produced identical raster samples in the selected renderer. Each incremental output began with the complete bytes of its predecessor. All assertions passed. The reader emitted a non-zero-indexed cross-reference table diagnostic even in strict mode, so its successful extraction is not evidence of complete file conformance.

The first change illustrates inconsistency between two current representations. The second eliminates that particular inconsistency but does not eliminate the earlier values. The third removes both metadata sources from the current view and still leaves both original markers physically present. Only the separate rewrite removes those markers from the observed output.

This behavior is consistent with the distinction between incremental save and unused-object collection in the [PyMuPDF document API](https://pymupdf.readthedocs.io/en/latest/document.html). The [pypdf 5.9.0 metadata documentation](https://pypdf.readthedocs.io/en/5.9.0/user/metadata.html) likewise exposes the information dictionary and XMP separately. Neither interface should be mistaken for an exhaustive confidentiality inspection.

The experiment is narrow by design. It does not establish the absence of sensitive information in arbitrary compressed streams, encrypted files, embedded documents, images or a repository retaining previous copies. It establishes that a metadata read returning no value and a file containing no historical value are observably different conditions even in a minimal PDF.

## Resolving disagreement without inventing authority

A practical importer often needs a single title to show in its interface. The easiest implementation chooses the XMP title when available and falls back to the information dictionary. That is a reasonable presentation policy in many modern workflows. It is not a general method of determining truth.

A newer XMP value could be the result of a deliberate editorial update, an unsynchronized export or an incorrect transformation. The older dictionary could contain the only correct title, or it could be a vestige of a template that was reused for a different purpose. Merely finding a more recent modification date would not resolve the problem because a timestamp in metadata is itself a declaration, not an independently authenticated record of the event.

The authority to decide between these interpretations is usually external to the file. A document generated under a controlled workflow can be checked against the approved business record. An imported historical document might instead be preserved as received, with disagreements recorded as part of its catalogue description. An extraction service serving an unknown consumer can return both values and the selected presentation value without destroying the distinction between them.

A useful internal representation gives every extracted assertion its origin: the property name, its namespace when applicable, the owning object, the revision under examination and the decoded value. The resolved value is a separate object containing the rule that selected it. This design need not expose a complicated data structure to every user. It does ensure that the apparent simplicity of the interface does not require the underlying evidence to be discarded.

There is also a legitimate argument for normalizing inconsistent imports immediately. Downstream applications may otherwise repeat incompatible resolution decisions, and contradictory values can confuse search and accessibility. Normalization is particularly appropriate when creating a new derivative under an explicit contract. It becomes problematic when applied silently to the sole preserved copy of an acquired document. The same operation is beneficial or destructive depending on the purpose of the resulting file.

## Identity is not a title, a UUID or a digest alone

Consider a technical report that exists in its initial published form, a later corrected edition and a separately generated accessible rendition. The title may stay constant while some content changes. Conversely, a copy with a different filename and title might contain exactly the same pages. Identity in this setting has multiple dimensions.

A repository's logical record identifier connects the editions to a continuing business or intellectual resource. A revision identifier distinguishes a particular state of that resource. A cryptographic digest identifies a particular byte representation under a specified hashing algorithm. A rendition identifier can distinguish an accessible derivative from the source without implying that their bytes or all their semantics are identical.

XMP provides vocabulary for some of these distinctions. The [XMP Media Management namespace](https://developer.adobe.com/xmp/docs/xmp-namespaces/xmp-mm/) distinguishes document and instance identifiers, and provides an original-document relationship for derived resources. These properties can be valuable in controlled workflows, but the presence of an identifier does not demonstrate that the declaring file was actually produced by that workflow. Any relying system still needs evidence tying the identifier to its own records.

PDF also has file identifiers in the trailer, discussed separately in [ISO 32000-2 clause 14.4](https://pdf-issues.pdfa.org/32000-2-2020/clause14.html#144-file-identifiers). They should not be confused with a cryptographic assertion about the identity of a real person or an authorization to access a business record.

There is a mathematical reason to resist conflating these mechanisms. An exact-byte digest changes when a metadata-only revision changes the file, subject to the usual qualification about hash collisions. A content-based equivalence relation might instead deliberately ignore metadata and compare only a chosen representation of the pages. That relation can be useful for duplicate discovery, but it can also group together files that differ in signatures, accessibility, annotations or embedded content. Choosing what to ignore defines what the resulting equivalence actually means.

A robust repository can retain all three relationships: the logical record to which the file belongs, the particular revision or rendition it represents and the digest of the stored bytes. It should not assign access privileges solely on the basis of a self-declared identifier. Otherwise a claim made by the document is allowed to determine how the system treats that very claim.

## Preservation and privacy are competing obligations

There are circumstances in which retaining the older metadata is precisely the correct behavior. A signed or archived record has an evidential history. A correction to the title of a later revision need not invalidate the historical fact that the earlier one had a different title. Rewriting the original can destroy evidence required to investigate the discrepancy.

There are other circumstances in which retaining the older bytes is unacceptable. A publication pipeline might release a document whose internal author field identifies somebody who should not be identified. The current metadata can be clean while an earlier revision still contains that value. The appropriate question for a distribution service is not simply whether the metadata panel looks acceptable, but whether the released representation meets the disclosure policy.

These two obligations cannot be satisfied by pretending that a single file can always preserve its exact historical byte sequence and simultaneously cease to contain information inside that sequence. If a byte range is required by an existing signature, removing material from it changes the authenticated input. The historical original and the distributable derivative have different purposes. They can be managed separately, with the original protected and the derivative subjected to a defined review before release. The derivative must not be presented as though the old signature authenticates its newly serialized bytes.

The full scope of that review extends beyond file-level metadata. A PDF can contain component metadata, review annotations, embedded files, form values, alternate text, resources and page content that carry information independently of the document title. A service needs a policy that states which kinds of material it is allowed to transfer. The simple marker experiment suggests a method of checking one part of that policy, not a proof that every possible source of disclosure has been eliminated.

The same distinction applies to external records. Removing a value from a PDF cannot remove it from an existing search index, a backup or a previously distributed copy. Systems that publish documents should treat the release boundary and the record-retention boundary as separate controls.

## When metadata becomes executable work

XMP is data, but decoding arbitrary structured data is not a passive operation. A PDF parser must locate the correct stream, interpret its filters and bound the decoded output. The XML processor must then parse that output under a separate set of resource and security constraints. A small container can carry a much larger decoded representation; bounding the compressed input alone is inadequate.

Namespace handling is particularly important. The prefix used in an XML document is an abbreviation, not the identity of the property. Two different prefixes can refer to the same namespace, while identical local names can belong to unrelated vocabularies. Comparing only local names risks confusing otherwise independent statements.

Unknown extensions present a more subtle problem. Preserving an extension during an archival transformation can be necessary to avoid data loss. Carrying every unknown field into a public derivative can violate an explicit disclosure policy. Rejecting every extension sacrifices interoperability. The sensible choice depends on the target contract: retain opaque information where preservation is required, include only approved information where the release policy requires that, and record the decision.

An implementation should also avoid treating a namespace URI as an instruction to fetch a resource from the network. External resource resolution is a distinct capability that should not be implicitly granted by importing metadata. The [OWASP XML external entity prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html) describes the need to control DTDs, external entities and resource loading as well as parser-specific limitations. Limits on decoded bytes, nesting, element counts and processing time remain useful even when external resolution is disabled.

The architecture that follows is a boundary between extraction, interpretation and authorization, rather than a general-purpose XML interpreter embedded without restrictions inside a PDF reader.

## Metadata as part of a document transaction

An edit that updates a title should be treated as one coherent change to a document state. If the document information dictionary is changed, the corresponding XMP projection may need to be reconciled under the target version and profile. If an external catalogue is updated as well, the application must define what happens when publishing the new PDF succeeds but updating the catalogue fails.

A workable design stages the new file, validates the intended current representations, records the resulting byte digest and publishes the association between that immutable artifact and the intended record state. A retry can then distinguish an already published artifact from a new revision. It is not sufficient to retry blindly by opening the current file and appending the same metadata update again.

An important property here is idempotence at the level of meaning rather than physical representation. An edit setting the title to a given value twice may produce the same current title while creating two different histories. If it is the result of a retried business operation, the duplicate history may be undesirable. If it represents two distinct editorial acts, the audit trail might require both. The distinction must be determined by the operation's identity and provenance, not by comparing title strings.

There are similar considerations when search indexing occurs asynchronously. An index should associate its extracted fields with the revision from which they were derived. Otherwise a slow extraction of an older file can overwrite the index entry for a newer one. A revision-conditioned update is more precise than allowing the last background worker to determine which account of the record is current.

The title is not just a convenience for a search engine. [W3C technique PDF18](https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF18.html) describes the use of the document title and its presentation in user agents to help people identify a document. A corrected title that remains unavailable to the intended reader has not achieved the same outcome as an accessible, correctly titled artifact. Conversely, a successful title extraction alone does not establish accessibility across all user agents.

## A more precise contract

The essential requirement for a metadata subsystem is to make the scope of its answers explicit. Extraction asks what a given revision declares. Reconciliation chooses a representation for a particular use. Authentication asks what evidence supports a claim. Preservation protects historical material. Sanitization evaluates the material that can leave a defined boundary. These are related operations, but their success criteria differ.

The five-file experiment shows why this matters: the visible page did not change, even as the current declarations moved from disagreement to agreement and then to absence. Physical removal required a different operation. A good document architecture makes those state transitions intelligible rather than hiding them behind a single method that appears to set or clear a title.

For document engines such as pdfShield, the design question is how to maintain those distinctions while transforming a complex object graph. A metadata subsystem earns its place in that graph by protecting the relationships between a document's descriptions, its revision history and the business records that give those descriptions meaning. The most useful thing a document can say about itself is not necessarily the most convenient field to retrieve. It is the claim whose origin, scope and evidential limits the receiving system can explain.

[More about pdfShield](/projects/pdfshield/).
