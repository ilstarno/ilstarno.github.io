---
layout: post
title: "Annotations are not page content"
description: "Document review, appearance streams and the preservation of meaning."
archive_order: 69
---

A document can be ready for circulation and still be a terrible record of the work that produced it. Consider a contract in which a reviewer has highlighted a clause, another has responded to the comment, and a third has approved a change to the wording. The final copy might retain a yellow highlight and a small note icon. It might look sufficiently similar to the reviewed draft that a person comparing screenshots would see nothing amiss. Yet the connection between the comment, the reply and the text under discussion could already have disappeared.

There is no contradiction here. PDF is capable of representing both the visible page and objects that participate in interactions with the page. An annotation is not merely a drawing in a different place in the file. It belongs to a model in which geometry, identity, interaction and appearance have separate responsibilities. A drawing can reproduce the appearance of a comment without retaining anything that makes it a comment.

The difficulty for a document engine is deciding which of these responsibilities must survive an operation. A publishing system preparing a fixed rendition may deliberately abandon interaction. A review system has good reason to retain it. A document archive might need both the visual record and the structured history, while a disclosure process may require that information be removed rather than simply hidden. The same implementation cannot responsibly make these decisions by guessing from the appearance of a page.

## The page and the objects associated with it

A PDF page contains instructions for painting its contents. Those instructions can establish a coordinate system, select fonts, draw images and paths, invoke other content streams and combine graphical elements. A page also has an annotation collection. The objects in that collection describe things that are associated with the page but have additional meaning or behavior.

A rectangle drawn around a paragraph and a square annotation may produce a similar image. In the first case the rectangle is part of the painting instructions. In the second it has an identity that the document processor can use to expose properties and support editing. A link may occupy an area of the page without contributing a visible mark at all. A text note may appear as a modest icon while carrying a much longer comment. Even the simple question of whether an object should be printed can require a decision independent of its appearance on a screen.

The common annotation dictionary provides a framework for this distinction. Entries such as /Subtype, /Rect, /Contents and /AP have different purposes, and their applicability depends on the object type and document version. The annotation is not a second copy of the underlying paragraph. It is a separate object associated with a region of a page. A subtype can refine the geometric description, introduce state or establish relationships to other objects.

This is important when an engine offers a generic annotation interface. Common fields deserve a common representation, but a single structure with interchangeable optional fields cannot substitute for subtype-specific validation. The requirements of a text markup annotation differ from those of a link, a widget or a file attachment. A change to the geometry of one does not necessarily have the same interpretation for another.

It is equally important not to mistake the generic ability to parse a dictionary for the ability to implement its behavior. An editor might preserve a subtype it does not support by retaining the relevant object graph. That can be a valuable compatibility property. It does not mean the editor is entitled to invent an equivalent visual representation, execute the object's behavior or claim that an arbitrary transformation has preserved all its semantics.

## Appearance as a representation of intent

The separation between appearance and semantics becomes particularly visible in the specification's evolution. The [published corrections to ISO 32000-2, clauses 12.5.2 and 12.5.5](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html) clarify the PDF 2.0 requirements surrounding appearance dictionaries and the interpretation of appearance-related properties. Unlike earlier versions in which an appearance dictionary could generally be optional, the PDF 2.0 rule requires one when writing or updating annotations, subject to specified exceptions.

An appearance stream is not a simple color property. It contains drawing instructions and may have its own resources and coordinate mapping. A processor cannot reliably treat the annotation's other presentation parameters as overriding the instructions it encounters there. The standard distinguishes the properties used to describe or generate an annotation from the instructions used to reproduce its stored appearance.

Consider an annotation whose author has selected a green border. An editor changes the color property to red but leaves the earlier appearance stream unchanged. The object now expresses a new presentation preference while still providing the old drawing. A consumer using the stored appearance has reason to continue displaying green. Regenerating the appearance during every read is not an acceptable general solution either: it might discard intentional details of the original appearance or introduce different typography, transparency and spacing.

For an editing operation, the better interpretation is that an appearance may be a derived representation whose regeneration has explicit dependencies. The engine should know whether the operation changes the annotation's semantic state, its geometry, its graphical representation or some combination of the three. When a complete appearance must be regenerated, the editor needs the right resources and subtype rules, not just a rectangle and a color.

The normal appearance is not always the entire story. Interaction may have distinct appearance states. A static page renderer cannot be expected to recreate every state of a document viewer at once. Consequently, a request to preserve the appearance must identify which state matters: ordinary screen display, a selected annotation, a printed page or some specifically defined review rendition.

Transparency introduces a further complication. An annotation is composited in the context of what has already been painted. A highlight intended to remain transparent over dark lettering is not equivalent to a solid yellow rectangle placed over that lettering. A transformation that copies paths but changes their compositing context can modify the result even though it has retained the right coordinates.

The relevant test for a preserved object is therefore not that the engine can display a plausible annotation. It is that it has preserved the required state, geometry, appearance and relationships under the specified operation. These are different testable conditions.

## What geometry can and cannot tell us

A rectangle gives a useful coarse description of an annotation's location. It cannot always specify the shape of the area that matters. A reviewer selecting the end of one line and the beginning of another might produce two narrow bands. The smallest rectangle enclosing both would include additional material that the reviewer did not select.

Quadrilateral coordinates allow a more detailed description in annotation subtypes that support them. Link annotations provide a useful example. The [correction to clause 12.5.6.5](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html) addresses quadrilateral activation regions and their relationship to the surrounding rectangle. A multi-line link in a particular tagged-PDF context requires quadrilateral data; the correction also distinguishes the region that can activate a link from the way the link looks. Thus a geometrically generous hit region and a discreet visible underline are not necessarily inconsistent.

A useful engineering model begins with a transformation T from source coordinates to target coordinates. In a PDF-style affine representation, a point (x, y) becomes (a x + c y + e, b x + d y + f). When the selected region is represented by four points, the transformation is applied to each point. If the target subtype also needs an enclosing rectangle, it can be obtained by taking the extrema of the transformed coordinates.

Transforming only two opposite corners of the original bounding rectangle is insufficient in general. To see why, take the rectangle with corners (0, 0), (4, 0), (4, 2) and (0, 2). Under the mapping (x, y) to (x - y, x + y), its transformed corners are (0, 0), (4, 4), (2, 6) and (-2, 2). The enclosing rectangle extends from (-2, 0) to (4, 6). A method that transforms only the first and third corners obtains horizontal bounds of 0 and 2 instead, losing both sides of the actual region.

This is elementary mathematics with a practical consequence: a document may continue to render correctly while the active region of its annotations is wrong. It is also possible to preserve all points and still produce an incorrect result if their ordering no longer has the meaning prescribed by the subtype.

The transformation must be interpreted in the appropriate coordinate space. A viewer often exposes top-left-origin coordinates or pixel positions after rotation and scaling. The document's default user space need not coincide with either. Page boxes, page rotation, rendering resolution and the appearance stream's local coordinates can all contribute to the mapping. The [PyMuPDF coordinate guidance](https://pymupdf.readthedocs.io/en/latest/grounding.html) illustrates the distinction between PDF coordinates, its page coordinate representation and displayed pixel coordinates.

There are two different operations that are easily confused here. Changing the page's rotation property changes its displayed orientation. Rewriting the page contents into a new coordinate system is a different operation and may require transforming the annotations themselves. Applying both transformations indiscriminately risks rotating the annotation twice.

Even an exact geometric transformation is not a solution to every anchoring problem. If a paragraph is rewritten and flows into another page, the original coordinates no longer identify the same statement. A workflow that must follow a comment through substantive text revisions needs additional evidence: perhaps a source-document identifier, a text selection with surrounding context, or a deliberate reviewer decision when the anchor becomes ambiguous. Such application information does not arise automatically from a PDF rectangle.

## A review thread is a graph

The appearance of a note is often the least interesting part of the object. Its author, text, relationship to other notes and resolution state may contain the reasoning behind a document change.

The published corrections to ISO 32000-2 clauses 12.5.6.2 and 12.5.6.3 describe annotation grouping and author-specific states. In particular, a state can be represented by a separate text annotation that refers back to another annotation through /IRT. Grouped annotations use related machinery with a distinct relationship type. A response, a grouping relationship and a state record should not all be interpreted as the same event merely because each involves a reference.

This naturally leads to a graph model. Let the annotations be vertices, with typed edges representing relationships. A popup can be associated with a parent annotation; a response can refer to an earlier object. Object references provide identity within a particular document, while application identifiers may be needed to relate corresponding objects between independently rewritten documents.

Suppose an export selects a single page out of a longer review document. It is not enough to copy its annotation dictionaries and preserve their original object numbers. Indirect references must be remapped, and the exporter needs to decide which associated objects belong in the selected result. A reference that has no valid destination is not an acceptable substitute for an omitted relationship.

A robust implementation can enumerate the selected objects, construct a source-to-destination identity map, copy their resources and rewrite the permitted relationships against that map. Where a relationship cannot be preserved, the export policy can expand the selection, reject the operation or explicitly represent the omission in an accompanying record.

There is also a computational argument for treating the review as a graph. With V vertices and E known relationship edges, constructing an adjacency index and traversing the reachable subset takes O(V + E) work when identity lookup is constant time and each edge is inspected once. Searching the full annotation population every time an object is deleted or copied can repeat that work unnecessarily. This is an algorithmic observation, not a benchmark: the cost of loading indirect objects, decoding streams and resolving resources must be considered separately.

An imported document should not be assumed to contain an orderly tree. Malformed relationships, missing objects and cycles must be dealt with using bounded traversal and explicit validation. A cycle should not cause the editor to recurse indefinitely or silently reinterpret the history. An application may distinguish a document it can display from a review graph it is willing to modify.

Finally, the recorded author of a comment is not itself proof that the named individual wrote it. PDF metadata is useful evidence of what a file asserts, but authentication is a separate matter. A trustworthy review workflow needs to establish identity and authority through the surrounding process rather than infer them from a name appearing in an annotation dictionary.

## Preserve, flatten and delete: an experiment

The difference between these operations can be observed without a complicated real-world document. A reproducible fixture consists of one 300 by 200 point page containing the text REVIEW TARGET, a highlight over the text and a reply note. The library also creates a popup object. The reply references the highlight through /IRT.

Three versions are compared: the original; a derivative that incorporates annotation appearances into page content; and a derivative that deletes the annotations. The experiment uses PyMuPDF 1.26.7 to create, transform and rasterize the documents and pypdf 5.9.0 to inspect the saved annotation references. Each derivative is saved with garbage collection and compression enabled. Rendering uses the default 72 dpi RGB rasterization. The entire page is 60,000 pixels.

| Observation | Original | Flattened | Deleted |
| --- | ---: | ---: | ---: |
| Entries in page annotation array | 3 | 0 | 0 |
| Reply references | 1 | 0 | 0 |
| REVIEW TARGET extractable | Yes | Yes | Yes |
| Render unchanged when annotation display disabled | No | Yes | Yes |

The three original entries are a highlight, a text annotation and a popup. Counting the objects is more precise than counting the visible icons; a single interaction can involve several objects. The flattened version retains visible markup even when annotation display is disabled, whereas the deleted version shows plain text.

There is an additional result worth reporting because it prevents an overly strong conclusion about visual equivalence. Although the original and flattened pages look very similar at this scale, a pixel-by-pixel RGB comparison detects differences.

| Comparison | Pixels with differing RGB values |
| --- | ---: |
| Flattened versus original with annotations visible | 351 |
| Deleted versus original with annotations disabled | 298 |
| Flattened versus deleted | 2,830 |
| Rewritten original versus original with annotations visible | 0 |
| Rewritten original versus original with annotations disabled | 0 |

The rewrite control uses the same serialization options but does not change the annotations. It matches the original exactly in both rendering modes. The differences in the other comparisons are therefore not explained merely by choosing those serialization options. The changed pixels in the first two comparisons are concentrated around the marked text, rather than the note icon. These observations do not establish the precise internal rendering mechanism responsible for the differences. They establish that exact raster equality is not demonstrated by this particular flattening or deletion operation, even in a small fixture.

The experiment illustrates why visual inspection is indispensable but insufficient. Looking at the flattened page reveals a yellow highlight and note icon. Examining its objects reveals that the interactive annotations and their reply relationship no longer exist. Its text remains extractable. A subsequent editor that tries to change the original note by finding its annotation object will not succeed.

PyMuPDF's [Document.bake documentation](https://pymupdf.readthedocs.io/en/latest/document.html#Document.bake) explicitly explains the loss of data beneath an annotation's visual representation. The experiment makes that trade-off concrete and adds a narrower result about exact pixel comparison under one renderer. It is not a comparison between commercial engines, nor does it establish the behavior of pdfShield. The fixture deliberately omits signatures, complex fonts, embedded files and multiple pages.

## Flattening is an editorial decision

The most useful interface for flattening begins by defining the required output, rather than asking a caller whether to remove annotations as though they were incidental clutter.

A print-oriented derivative might need the page content and the appropriate annotation appearances. An interactive review copy should retain the objects that support the review. A fixed archival rendition might need a separate record of the discussion. A disclosure copy may instead require removing selected material and verifying that it cannot be recovered from the delivered document.

These are different artifacts. Producing the first and naming it the second creates a misleading record. A recipient might assume a note icon can be opened or a highlighted clause inspected in its review context. In the experiment the icon survives flattening, but the relationship does not. A recipient has no way to reconstruct the reply merely by looking at the yellow shape.

There is also a choice about which annotations participate in a flattened rendition. Some are interactive controls. Others are designed to be displayed or printed under particular conditions. A popup might expose private working text that is inappropriate for a public copy, even though its note icon is acceptable. The engine should not indiscriminately turn every object into page content.

For a workflow that needs to preserve both the review history and a fixed rendition, the stronger approach is to retain the reviewed source as an independent artifact and produce the rendition from that source. The relationship between them can be recorded by the application, with the revision identity and selected operation. The renderer is responsible for visual fidelity; the review record is responsible for explaining what the marks mean.

The order of these operations matters when signatures are involved. A signature authenticating an earlier document revision does not automatically authenticate a newly flattened derivative. Even if the result looks the same, it is a different representation. In a signed-document workflow, transformation must be reconciled with the signature and modification policy before a new artifact is circulated. The companion essay on [revision-aware signature validation](/blog/pdf-incremental-updates/) develops that distinction in more detail.

## Removing a mark is not removing its subject

A highlight usually refers to material that remains in the page even when the annotation is deleted. The experiment shows this directly: all three documents retain the original words. A reader can still search for them.

This distinction becomes consequential for redaction. A redaction annotation represents a proposed region of removal; applying the redaction is a different operation. The [PyMuPDF page API](https://pymupdf.readthedocs.io/en/latest/page.html) separates creation of such annotations from the content removal procedure. The latter has distinct handling for text, images and vector graphics. This is an implementation example of the difference between recording a decision and applying that decision to the document.

A visible overlay, even if it is entirely opaque, is not a guarantee of removal. The underlying page instructions may still carry the original text or image. Even when a current page no longer refers to the sensitive content, a prior incremental revision, alternate resource or attached document may retain it. A responsible disclosure workflow verifies the entire released artifact against its policy, not just the rendered region.

The correct choice of verification depends on the nature of the data. Text extraction can establish whether particular text is still accessible through a given extractor, but cannot prove the absence of information encoded in an image. Searching raw bytes does not account for every compressed or encoded representation. Rendering shows what is visible, not every reachable object. A high-assurance operation combines structural inspection, extraction, rendering and appropriate checks on historical revisions and associated files.

There is a tension between preserving an evidentiary history and removing information from a disclosure artifact. It should be resolved by artifact boundaries and access control. A restricted original may retain the decisions and the material on which they were based; the released derivative must meet the separate removal policy. Trying to make a single file satisfy both purposes can defeat one of them.

## Accessibility is more than a visible mark

A visible underline is a poor foundation for an accessible link. It is a visual convention, not an association between meaningful text and an interactive target. A link annotation can define where a pointer interaction occurs, but an assistive technology also needs the logical relationship between the link and the text describing it.

[W3C technique PDF11](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF11) explains one method of representing this relationship through tagged PDF. It connects the link structure element to the annotation and the content that identifies the link. Its verification procedures include examining the tag tree or accessibility representation and testing interaction with the keyboard. This is guidance for satisfying accessibility criteria, not a claim that any particular structural pattern automatically certifies an entire document.

Consider what happens when a link is copied as an appearance. The page still displays the underlined words. The activation region and the logical association may nevertheless be absent. Conversely, a poorly positioned activation region might make a visually correct link difficult for a pointer user while its logical label remains correct. These are different faults.

This suggests that a comprehensive transformation test needs at least three kinds of observations: the rendered page, the interactive object model and the accessible structure. A raster comparison cannot certify accessibility, just as a tag tree inspection cannot certify visual alignment. The experiment above tests the first two in a limited context; it does not establish the accessibility of the sample or its derivatives.

## The contract of a document engine

The central engineering question is not whether annotations can be rendered. It is what the engine promises when a document is changed.

For preservation, the promise can include retaining subtype information and valid relationships, keeping coordinates consistent with any page transformation and maintaining the resources needed by the appearance. For flattening, it can specify the display state to be incorporated into the page, the interaction deliberately discarded and the visual comparison appropriate to the output. For deletion, it can define which related objects are removed and whether the operation concerns only the current review model or also the recoverability of data.

Each promise has a corresponding verification strategy. A parser can establish whether references resolve. A renderer can compare page images under a controlled configuration. A semantic test can inspect comments, links and relationships. A disclosure validator can examine the wider artifact for data that should not remain. None of these strategies is interchangeable with the others.

An annotation engine that makes these distinctions explicit is easier to integrate into larger document workflows because the caller is not forced to guess what a generic edit operation means. A contract review application, a fixed-rendition generator and a disclosure service can share the underlying document architecture without sharing the same policies.

The broader lesson is that the apparent simplicity of a page is deceptive. A document records more than what its reader sees. Its annotation layer can describe how the reader interacts with the page, what another reader thought of its contents and which questions remain unresolved. Rendering that layer faithfully is necessary. Knowing when to retain it, when to turn it into graphics and when to remove it is the more consequential responsibility.

## References and related reading

- [ISO 32000 PDF resources, PDF Association](https://pdfa.org/resource/iso-32000-pdf/) and the published [interactive features corrections, clause 12](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html).
- [PyMuPDF annotation API](https://pymupdf.readthedocs.io/en/latest/annot.html), [document API](https://pymupdf.readthedocs.io/en/latest/document.html) and [page API](https://pymupdf.readthedocs.io/en/latest/page.html), for implementation-specific behavior.
- [W3C WCAG technique PDF11](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF11), for the relation between tagged link content and annotation interaction.
- [AcroForms and the interactive data model](/blog/pdfshield-acroforms/) and [pdfShield](/projects/pdfshield/).
