---
layout: post
title: "PDF/A and the economics of long-term readability"
description: "Archival documents as a dependency-management problem."
archive_order: 71
---

An archive inherits the dependencies of every document it accepts. A letter generated from a proprietary office template may depend on a font installed on the author's machine, a linked picture stored on a network share, or a calculation that only the originating application understands. Each dependency is another institution, technology or configuration whose survival the archive must implicitly assume. The importance of PDF/A lies in its attempt to reduce this inheritance, not in the introduction of a more prestigious file extension.

Consider a signed inspection report, prepared with a manufacturer's software, that will be consulted when the equipment is repaired years later. Its page arrangement matters: a measurement belongs to a particular diagram, a qualification modifies a particular sentence, and the reader needs to distinguish the approved result from subsequent commentary. Preserving the spreadsheet used to calculate the report may be equally important for another purpose. Neither object is a satisfactory replacement for the other. The preservation problem begins with deciding which information must survive, in which form, and what constitutes evidence that the surviving object still represents the original.

ISO 19005-2:2011 addresses the long-term preservation of static page-based visual representations using PDF 1.7. Its [published scope](https://www.iso.org/standard/50655.html) explicitly leaves storage media, conversion processes and rendering implementation outside the standard's remit. This boundary is fundamental. A format can constrain the dependencies of a document; it cannot compel an organization to maintain an archive. Nor can its conformance rules decide whether an original document has been faithfully transcribed.

## A contract about dependencies

The central problem is more closely related to reproducible software builds than to image compression. A page description refers to resources whose interpretation ultimately creates marks on a surface. Fonts supply glyph outlines and metrics, color profiles describe the relationship between numerical components and color, and graphics resources contribute geometry and images. Some of these dependencies are easy to recognize; others exist several levels down in a graph of reusable objects. A form XObject might contain text, an annotation appearance might refer to a font, and a transparency group might introduce a color space absent from the page's immediate resource dictionary.

Ordinary PDF permits choices that make sense in an interactive environment. A viewer can supply a standard font that was not embedded, for example. The result can look perfectly satisfactory on today's workstation. What the archive actually possesses, however, is a reference to a resource and an expectation about the software that will supply it. Substitution may be unnoticed until a different renderer or a replacement resource changes the result.

An archival profile substitutes a more demanding contract for that expectation. It restricts dependencies and permitted behavior so that the future interpreter has a better specified object to work with. A useful analytical distinction is between the document's declared resources, the subset actually used in its presentation, and the dependencies of the archive itself. An embedded font belongs to the first two categories; the storage system holding the file belongs to the third. Closing the first graph does not close the third.

This view agrees with the Library of Congress's [digital-format sustainability factors](https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml), which consider external dependencies alongside disclosure, adoption, self-documentation and other properties. Their framework also makes clear why a format's technical virtues cannot be evaluated independently of the available preservation institutions and tools. A perfectly specified format that nobody can economically interpret presents a different risk from a widely implemented format with ambiguous dependencies. PDF/A seeks to reduce the latter problem while retaining much of the PDF ecosystem.

Self-containment must not be confused with independence from software. Even an entirely embedded description still needs an interpreter implementing the relevant specification. The interpreter also performs operations whose output may vary at the pixel level, such as rasterization and antialiasing. Archival design reduces unspecified inputs to interpretation. It does not abolish interpretation itself.

## The profiles are not a sequence of quality grades

The four parts of ISO 19005 represent distinct choices about the permitted PDF substrate and document features. Choosing a profile is closer to selecting an interchange protocol than to selecting a resolution on a scanner.

| Part | Underlying PDF specification | Practical distinction |
| --- | --- | --- |
| PDF/A-1 | PDF 1.4 | Restricts older PDF features; transparency is excluded. |
| PDF/A-2 | PDF 1.7 | Accommodates later PDF graphics features, including transparency, under archival constraints. |
| PDF/A-3 | PDF 1.7 | Broadens the permitted kinds of embedded files. |
| PDF/A-4 | PDF 2.0 | Uses the newer base specification and defines specialized engineering and embedded-file variants. |

The [PDF Association's ISO 19005 overview](https://pdfa.org/resource/iso-19005-pdfa/) is a useful orientation to these relationships. For procurement or implementation, the selected part, edition and applicable amendments must be made explicit. A system that advertises archival output without identifying its profile has not stated enough for another party to define an acceptance test.

The letter suffixes in the earlier parts introduce another dimension. For parts 2 and 3, B addresses the visual preservation baseline, U adds requirements intended to support reliable Unicode text interpretation, and A adds structural requirements. Part 1 has A and B rather than U. The [Library of Congress format catalogue](https://www.loc.gov/preservation/digital/formats/fdd/text_fdd.shtml) distinguishes these profiles individually. PDF/A-4 uses a different arrangement; the older A/B/U suffix scheme should not simply be projected onto it.

The apparent hierarchy within a particular part should not be mistaken for a hierarchy across parts. An archive that has invested in a well-understood older profile may sensibly continue to accept it for uncomplicated records. Another archive may need a later profile to preserve the appearance of modern diagrams without destructive flattening. Converting a faithful document to an older version merely because that version has been used longer can introduce a larger risk than accepting the newer profile.

Similarly, A-level requirements are not a guarantee that a reader using assistive technology can make sense of the document. A tagged paragraph placed in the wrong reading order can have valid structural machinery while conveying a misleading sequence. A Unicode mapping says something about characters, not whether the characters correctly transcribe the source. The Library of Congress's [Recommended Formats Statement for textual works](https://www.loc.gov/preservation/resources/rfs/text.html) identifies PDF/UA and PDF/A separately among its preferred page-layout options. Accessibility and preservation overlap, but they answer different questions.

## Why an identification label is not a proof

PDF/A identification is expressed through XMP metadata. In parts 2 and 3, for example, the identification properties declare the applicable part and conformance level. An intake application can use this information to choose a validator, but a declaration is merely the producer's assertion about the object. Its existence says nothing about whether the rest of that object satisfies the declared restrictions.

A small experiment illustrates the distinction. Four single-page documents were generated with PyMuPDF 1.26.7. They display the same short ASCII string. One uses an ordinary unembedded standard font, another adds a PDF/A-2b identification packet to that representation, a third embeds a font program as well as declaring the profile, and the fourth encrypts the latter representation. pypdf 5.9.0 independently inspects the metadata, font descriptor and encryption state; both libraries extract the original text.

| Synthetic document | PDF/A-2b declaration present | Font program present | PDF encryption present |
| --- | --- | --- | --- |
| Ordinary | No | No | No |
| Identification added | Yes | No | No |
| Identification and embedded font | Yes | Yes | No |
| Identification, embedded font and encryption | Yes | Yes | Yes |

The first two documents produce identical raster samples in the selected renderer. The third and fourth also produce identical samples to each other once the fourth is opened with its password. These equalities are observed results for two pairs, not a comparison between the unembedded and embedded font representations.

The relevant restrictions can be checked against the [veraPDF implementation rules for parts 2 and 3](https://github-wiki-see.page/m/veraPDF/veraPDF-validation-profiles/wiki/PDFA-Parts-2-and-3-rules): 6.6.4-1 and 6.6.4-2 concern the identification schema and part, 6.2.11.4.1-1 concerns the inclusion of font programs used for visible text, and 6.1.3-2 prohibits document encryption. Thus the second file contradicts a font requirement, while the fourth contradicts the encryption requirement despite carrying an embedded font and the identification packet. The third has merely passed the three targeted observations; it has not established conformance to the full profile.

The experiment exposes a practical weakness in acceptance pipelines that infer conformance from an XMP field, the ability to open a file, or a visual preview. An encrypted document can appear entirely ordinary to an authorized operator, and an unembedded font can appear perfectly correct to a renderer with an available substitute. None of those observations tests the dependency the archive is trying to eliminate.

## Conversion must preserve the record, not just satisfy the validator

Adding the missing font seems like a straightforward response to a conformance failure. Sometimes it is. When the exact resource remains available and its embedding rights permit redistribution, the generator can incorporate the font program and construct the associated encoding and metrics. When the resource is unavailable, conversion must make a judgment about acceptable substitution. The correct decision depends on the document's purpose.

A font is not interchangeable merely because another font has similar letter shapes. Metrics affect placement, character-to-glyph mapping affects identity, and a change in glyph selection can alter a symbol in a mathematical expression. For complex scripts, shaping decisions may involve a sequence of characters and multiple glyphs rather than a simple one-character-to-one-glyph correspondence. Embedding an arbitrary font while leaving incompatible encodings and widths in place introduces a new failure.

Color presents an analogous problem. Declaring an output intent does not retroactively establish the origin or interpretation of every color value in a document. A transformation of color values and the declaration of their intended interpretation must be coordinated. Depending on the color spaces and profile in use, conversion can change which distinctions remain representable. A tiny shift in the background of a letter might not matter; in a scientific image, differences of hue can encode observations. The same mathematical conversion therefore has different preservation implications.

Transparency creates another instructive example. Suppose a modern diagram uses partially transparent overlays. A converter targeting PDF/A-1 may need to replace that arrangement with other graphics that reproduce its visual result. Flattening the whole page into a bitmap can simplify the immediate problem, but destroys text and vector properties unless those properties are separately reconstructed. Flattening only affected regions introduces more complicated resource and boundary management. Selecting PDF/A-2 where permitted may preserve more of the original representation with less transformation.

These are reasons to plan conversion as a set of explicit operations on a source document, rather than an indiscriminate sequence of fixes driven by the first validation error. A validator can identify an inadmissible resource; it cannot infer what a missing glyph ought to have looked like. For an intake workflow, an unresolved substitution should become an exception requiring an authorized decision. Silent conversion merely transfers the uncertainty from the software into the archived record.

For newly generated documents the economics are different. The engine owns the fonts, image encodings and document layout before the page descriptions exist. It can impose the target restrictions during generation rather than reconstructing intent afterward. This is often the strongest argument for treating archival output as an explicit generation mode. It is less expensive to retain original layout and mapping information than to attempt to recover it from drawing commands.

## What a validator can establish

Validation is a separate computational task. A parser resolves the object graph; a conformance layer evaluates obligations against that graph. The [veraPDF validation documentation](https://docs.verapdf.org/validation/) describes how requirements are represented as machine-applied validation profiles. The distinction between general syntax, graph validity and the restrictions of a particular profile matters for both the implementer and the institution receiving the result.

Consider the font requirement again. A page may contain a font dictionary but never use it. A resource in another object may actually be invoked by a content stream. The validator must establish which fonts are used for rendering, inspect their descriptors and programs, and evaluate applicable exceptions. The relevant rules extend beyond the existence of a stream to questions of glyph coverage and metrics. An implementation that merely searches all dictionaries for a FontFile entry is evaluating a much weaker condition.

This has implications for performance. In an idealized document with P pages, each referring to the same K reusable resource objects, a traversal that rechecks every resource independently may perform work proportional to P times K. A shared cache keyed by validated object identity can avoid repeated context-independent checks. If a validation rule depends on the usage context, however, reusing a result solely by object number may be wrong. A font that is used only for invisible text in one location might be used for visible rendering elsewhere. The cache must therefore distinguish intrinsic resource properties from usage-specific obligations.

The general engineering principle is to evaluate each intrinsic predicate once per relevant object version, and propagate its outcome through the contexts in which it is used. Cycles and malformed references require bounded traversal; compressed streams require bounded decompression; and a parser's repair decisions must be distinguishable from an authoritative interpretation of the source. Optimization should make complete validation feasible, not weaken the conditions being tested.

A credible conformance report binds its conclusion to the exact file examined. It identifies the selected profile, the validator and its version, and the specific failed rules. The archive can then reproduce the evaluation or explain why an updated validator has reached a different result. Where two implementations disagree, the difference is a reason to examine the relevant requirement and the document structure, not to select whichever answer is more convenient.

## Attachments extend the archive's responsibilities

The ability to package a page representation and associated machine-readable data in one document is valuable. An invoice can preserve its human-readable layout and include structured invoice data. An engineering report can accompany drawings with original measurements. PDF/A-3 and specialized PDF/A-4 profiles provide broader possibilities for such packages than earlier archival parts.

The trade-off is that preserving the container does not automatically preserve the future usability of its payload. A conforming outer PDF may include a file whose internal format has its own dependencies, undocumented features or separate security properties. The document can remain readable as pages while its embedded computational artifact becomes unusable.

There is also a question of agreement between representations. Suppose the visible report contains a result of 12 units while an associated data file records 21. A validator concerned with the structure and permitted features of the PDF cannot decide which figure expresses the approved result. That requires a domain-specific reconciliation rule. When a document is generated from structured data, a stronger architecture derives both the visible and machine-readable representations from the same immutable snapshot and records their association before publication. Even then, the transformation rules can contain defects; independent checks remain worthwhile.

An archive should therefore apply two levels of acceptance. The container is evaluated under its chosen archival profile. The associated files receive a separate inventory, media-type assessment, integrity evidence, security inspection and retention policy. Extraction is subject to access controls as well as resource limits. Permitting a file in an archival package is not equivalent to authorizing a recipient to execute it.

The apparent advantage of a self-contained package can consequently increase the burden of preservation if attachments are accepted without a policy. In some collections, separately managed source files and an archival page representation may be easier to govern than a single elaborate container. In others, the association within the package is itself important evidence. The right choice follows from the required relationship, not a preference for fewer files.

## Authenticity, confidentiality and the limits of the format

A conforming archival document can contain a false statement. It can be the wrong version of a legitimate report, or a correctly formatted copy of a record that was never approved. Conversely, an authentic historical document may fail a modern conformance check. Conformance and provenance must be treated as independent properties.

The earlier experiment also illustrates why prohibiting PDF encryption is not the same as prohibiting confidentiality. A protected archive can encrypt the storage volume or object store and maintain controlled access to the plaintext representation. The document is then independent of a particular PDF password scheme, while the repository remains responsible for preserving the keys and access policy necessary to recover the record. The protection boundary has moved; it has not disappeared.

This distinction becomes particularly important when creating an archival derivative of a digitally signed source. Changing the font resources or rewriting the file can invalidate a signature over the original bytes. An incremental update might preserve the original signed revision while changing the current representation, but that does not establish that the new representation was approved by the signer. The obligations discussed in [revision-aware signature validation](/blog/pdf-incremental-updates/) still apply.

An institution that requires both the original signed evidence and an archival derivative should preserve the original object, bind the derivative to it through a recorded transformation, and distinguish the original signer from the authority responsible for the conversion. A newly signed derivative may authenticate that conversion authority's assertion, not manufacture a new assertion by the original signer. Where the original is confidential, its retention and the distribution of the derivative also need separate policies.

The same reasoning applies to deletion of metadata. A historical revision can retain information absent from the latest logical view, as the [document metadata investigation](/blog/pdfshield-metadata/) demonstrates. The archive may have good reason to keep this history, while a disclosure workflow may have equally good reason to remove it. These are different products of different authorization decisions.

## The cost of preserving a decision

The economics of preservation are primarily about the distribution of work over time. An upstream generator can pay the cost of capturing its resource dependencies once, before losing access to them. A receiving archive that accepts inadequately specified documents postpones that cost to a later date, when the original resources may be harder to obtain and the people who understood their significance may no longer be available.

The relationship can be expressed without assigning speculative monetary values. For N documents, let g be the additional work per document required to generate a constrained representation, v the work of validating it, and r the number of future accesses that would otherwise require a dependency reconstruction costing d units of work. The simplified comparison is between N(g + v) and Nrd. This is an illustrative model, not a forecast: dependencies can be shared, reconstruction may be impossible, and some documents may never be consulted again. Its value is to show that the apparent economy of a cheap export may merely defer the difficult work to another institution.

The costs do not vanish when a file passes validation. A durable repository needs integrity checks, independent copies, recovery procedures, access controls and format monitoring. The [NDSA Levels of Digital Preservation](https://www.ndsa.org/publications/levels-of-digital-preservation/) provide an institutional framework for assessing preservation activities beyond the choice of file format. If a storage system loses the only copy of a file, no conformance requirement can reconstruct it. If all copies silently inherit the same corruption, replication alone has not solved the problem.

A useful acceptance record connects several kinds of evidence:

| Evidence | Question answered |
| --- | --- |
| Source identifier and digest | Which original object was received? |
| Transformation record | What changed, and under whose authority? |
| Target profile and validation report | Which constraints were evaluated against the output? |
| Content comparison | Which important visual and semantic properties survived? |
| Stored output digest | Can later retrieval be checked against the accepted bytes? |
| Retention and access policy | Who may preserve, retrieve, disclose or dispose of it? |

These obligations extend beyond the document engine. The engine can produce constrained bytes and a report; the repository must preserve the association between them. A transactional intake system should avoid advertising a record as accepted before the output and its evidence are durably associated. A crash between storing a file and recording its approval otherwise creates the same sort of ambiguous state that a transactional database tries to prevent.

The most consequential distinction is between a record and a representation of that record. An institution may elect to retain an archival page representation, a richer editable source, an original signed artifact, or all three. These choices have different purposes. PDF/A provides a disciplined way of describing one of those representations. Its value is greatest when that discipline is integrated into the decisions about authenticity, access, and storage that the format itself deliberately leaves outside its scope.

[More about pdfShield](/projects/pdfshield/).
