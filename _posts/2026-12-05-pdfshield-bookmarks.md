---
layout: post
title: "Bookmarks and the topology of a PDF"
description: "Preserving navigation when documents are assembled or modified."
archive_order: 68
---

A collection of pages does not necessarily constitute a navigable document. Consider an engineering specification with a main text, an appendix supplied by another department and a series of revisions inserted between them. A reader looking for the definition of a requirement should not need to remember where the page happened to be before the last assembly. The bookmark titled "Definitions" ought to lead to the definition, not merely to the place where it used to reside.

This distinction becomes consequential precisely when the document is most useful: when it is being assembled, reorganized or amended. A navigation system can continue to display an entirely plausible set of section titles after its references have lost their meaning. Nothing in the appearance of an individual page reveals the problem. Even checking that a bookmark opens an existing page is insufficient. The important question is whether it opens the intended page, at a position that remains meaningful to the reader.

PDF offers a particularly instructive example of this problem because it separates presentation, object identity, hierarchical navigation and page order. The resulting engineering challenge is closer to linking separately compiled programs than to adding a table of contents to a word processor.

## The document has several kinds of order

A PDF file has a physical byte order, which is the order in which its objects and streams happen to be serialized. The page tree defines a different order: the sequence in which pages are presented to a reader. The outline supplies yet another ordering, chosen by the author to communicate the relationships between topics. These three orders can vary independently.

The outline may lead the reader from an overview to a detailed annex and then back to an earlier definition. Two entries may legitimately refer to the same page at different positions. A parent entry may represent a subject which has no single corresponding page of its own. An algorithm that sorts an outline by destination page number because it assumes that the document is disordered can therefore destroy a deliberate editorial decision.

ISO 32000-2 addresses navigation in clause 12.3. The [published corrections to the interactive features clause](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html) clarify several details of this machinery, including the boundary conditions on sibling references. The outline root and its descendants are reachable through the document catalog. A reader encounters a hierarchy of outline items, rather than a flat array of labels and integers.

The relationship between siblings is expressed through forward and backward references; each item can also have children. Expansion state and descendant counts affect how that hierarchy is presented. Unlike a list held in application memory, these relationships are distributed among serialized dictionaries. A malformed graph can contain two incompatible descriptions of the same local ordering. For example, a node may point to another as its next sibling without the latter pointing back. Repairing such a graph necessarily involves deciding which evidence to prefer.

This is one of the places where a document library needs to distinguish an operation that reconstructs an intended hierarchy from one that merely copies objects. A repaired outline can be useful, but its existence does not demonstrate that the original document contained the reconstructed hierarchy.

## A bookmark is not a page number

It is convenient for an API to expose destinations as numbers. A caller can create an outline item for the third page without knowing how that page is stored. Convenience at this boundary should not become the persistence model.

An explicit destination in the document can designate a page object and a viewing mode. Its operands may describe a particular location, magnification or fitted region. A library can resolve the referenced page into a current ordinal when presenting the outline to an application. After a page tree change, that ordinal may differ while the page reference itself remains appropriate.

The distinction resembles the relationship between a database primary key and the position of a row in a sorted query. The key answers which entity is involved; the ordinal answers where it appears in one arrangement. Conflating the two creates a hidden dependency on sorting.

There is also a third notion: the page label displayed to the reader. A publication might give its introduction Roman numerals, begin the main text at 1 and identify appendices with prefixes. ISO 32000-2 clause 12.4.2, including its approved corrections, describes the labeling rules. The PDF Association's [discussion of page labels](https://pdfa.org/pdf-ux-page-labels/) shows their practical role even in the distributed edition of the specification itself.

An application receiving a request to go to page 12 should understand whether the caller means the twelfth physical page, a zero-based index, or the page labeled 12. If the label is shared by multiple pages, the request may have no unique answer. A label is suitable for communication with a reader; it is not necessarily a suitable key in an internal index.

## When two correct documents produce an ambiguous whole

Named destinations provide a useful abstraction. Instead of embedding a particular page reference in every navigation consumer, a producer can give a location a name. Several links can then refer to that name, and a change in the destination can be expressed in one place.

The abstraction creates a namespace. Within one independently authored document the name intro might be perfectly adequate. A second document can use exactly the same name with an entirely different meaning. Both sources can be internally coherent, yet their concatenation requires a choice about what the name will designate.

This is a familiar problem in software composition. Two modules can contain identically named symbols while referring to different implementations. A linker can preserve module scope, introduce qualified names or reject an ambiguous combination. It cannot make two distinct unqualified meanings coexist merely by appending their definitions to a table.

A PDF assembly operation faces analogous choices. It can reject the collision, qualify one or both names, preserve an existing public name and introduce a different name for the incoming destination, or deliberately unify two references when there is evidence that they express the same intended location. The last option should not follow simply from equality of strings.

Renaming a destination is not complete until all relevant consumers are considered. Otherwise the name tree may contain both the new and old names, while an imported hyperlink continues to use the ambiguous one. Adding a record and rewriting references are different operations.

The distinction matters beyond outlines. A named destination may be consumed by a link on a page, an opening action or a reference from another file. A producer cannot always enumerate all external references. A stable public name can thus be part of an interoperability contract, and the freedom to change it depends on whether the document is being edited in place or published as an entirely new artifact.

## An experiment in composition

Two synthetic two-page PDFs were constructed with PyMuPDF 1.26.7 and pypdf 5.9.0. The first contained pages marked A INTRO and A DETAIL; the second contained B INTRO and B DETAIL. Each had a two-level outline and a named destination called intro, directed to its own introduction. The content markers provide an independent oracle: the target is checked against the words on the resolved page rather than merely against a numeric page range.

The documents were appended using the versioned pypdf writer API. The resulting document was reopened with its strict reader. In a subsequent operation PyMuPDF moved the first page to the end of the document. A final variant changed the page labels without changing the page sequence or outline targets.

The results show three distinct properties of navigation. Page order is shown here using the one-based ordinals familiar to a reader; the executable record uses zero-based indices.

| State | Physical sequence | A introduction | B introduction | Named intro |
| --- | --- | --- | --- | --- |
| Source A | A INTRO, A DETAIL | 1 | — | A INTRO |
| Source B | B INTRO, B DETAIL | — | 1 | B INTRO |
| Appended | A INTRO, A DETAIL, B INTRO, B DETAIL | 1 | 3 | A INTRO |
| Reordered | A DETAIL, B INTRO, B DETAIL, A INTRO | 4 | 2 | A INTRO |

The two hierarchical outlines survived the append operation and pointed to their respective source content. The named destinations did not both survive under the shared name: the inspected output exposed a single intro entry, directed to the first source's introduction. This is an observation about the specified library version and fixture, not a general statement about all PDF merge tools or a claim that every imported consumer was rewritten incorrectly.

In the reordered document, the first source's introduction moved from ordinal 1 to ordinal 4. Its bookmark and surviving named destination still resolved to A INTRO. The corresponding child bookmark continued to identify A DETAIL even though the child now appeared earlier in the physical document than its parent.

The next variant assigned a constant label X- to the first two pages and decimal labels Y-1 and Y-2 to the remaining pages. The labels were extracted as X-, X-, Y-1 and Y-2. All existing outline and named destination resolutions remained unchanged. This provides a concrete example in which page label equality does not imply identity.

Finally, an independent construction of the appended document explicitly added B:intro, directed to the second introduction. Both target meanings were then separately available. This control demonstrates that the output can represent the distinction. It does not demonstrate that existing hyperlinks or external references have been migrated to the qualified name; the fixtures contain no such consumers.

The experiment is reproducible using the [source and captured observations](https://github.com/ilstarno/ilstarno.github.io/tree/main/_editorial). The implementation references are the [pypdf 5.9.0 writer](https://pypdf.readthedocs.io/en/5.9.0/modules/PdfWriter.html) and [reader](https://pypdf.readthedocs.io/en/5.9.0/modules/PdfReader.html) documentation, and the [PyMuPDF document API](https://pymupdf.readthedocs.io/en/latest/document.html).

## Assembly as a mapping between identities

A useful internal representation for a merge is a mapping from the source document identity and source page identity to the corresponding output page identity. Consider a page with object number 17 in document A and another with number 17 in document B. The number alone is not sufficient to identify either. Nor is its current position within the input document sufficient if that input itself changes during the operation.

A source-qualified mapping expresses the provenance of a copied page. An outline item whose destination points to A's page 17 can be relocated through that mapping. The same mapping can be used by page annotations that refer to internal locations. Each class of consumer must still be decoded according to its own semantics.

There are important cases in which a mapping to a single output identity is too weak. If a page is included twice, the source page has two output occurrences. Should an imported bookmark point to the first, to the copy in its own chapter, or to both through separate outline entries? Neither the original page reference nor the numeric order answers that question. A mapping may need an occurrence or assembly context in its key.

Extraction produces the opposite problem: some source pages have no output identity. If an outline item targets a removed page but contains children whose targets survive, the application has alternatives. It can preserve a non-navigating grouping item, promote the surviving children, remove the entire branch, or ask an upstream editing policy for a substitute target. Redirecting every lost destination to the first retained page keeps the graph superficially connected but usually erases its meaning.

The general requirement is not that every old reference survive. It is that the outcome of each reference can be explained by the semantics of the requested transformation.

A useful way to reason about the work is to count reference resolutions. Suppose a document contains P pages and D explicit internal destinations. An approach which scans the entire page list to locate each destination performs up to D times P comparisons in the worst case. Constructing a page identity index in a single traversal, then resolving each destination through a hash table, requires expected work proportional to P plus D, assuming bounded hash costs. The index uses memory proportional to P. This is a traversal analysis rather than an end-to-end benchmark. Reading compressed objects, maintaining occurrence maps and serializing the transformed document can dominate the time in either architecture.

For a small document a repeated search may be perfectly adequate. The stronger reason for the indexed approach is not speed but the ability to make relocation decisions in a single consistent coordinate system. The map is also a convenient place to detect missing and multiply represented source identities before any rewritten destination is published.

## The geometry of arrival

Page identity is only part of a destination. A bookmark that arrives at the correct page but opens at the wrong place can still fail the reader. The difference matters in drawings, regulations with densely packed provisions, and documents in which two logically separate sections begin on the same sheet.

A page can be rotated, cropped, scaled or placed into a new sheet as part of an imposition operation. Suppose a local coordinate pair is transformed by an affine map represented by a matrix M and a translation t. A point p in the original coordinate system corresponds to M p + t in the new one. If the page content is transformed in this way, a destination anchored to that content may need the corresponding relocation.

A simple numerical illustration is an original point at (20, 40), followed by a content scaling of two and a translation of (10, 15). The relocated point is (50, 95). Retaining the original operands would select a different location in the transformed coordinate system. This illustration assumes the original and new coordinates are expressed in compatible axes; a real pipeline must account for the PDF page boxes, rotation and the library's coordinate convention.

Not all destination modes describe a point. Fitting a rectangle, fitting an entire page and specifying a location with an optional zoom express different reader intentions. It may be possible to preserve a fit mode directly when the page remains an independent sheet. It may be necessary to change the mode when the sheet becomes a small region of a composite page. Mapping a point correctly is therefore not a complete algorithm for relocating navigation.

There are also destinations whose meaning is tied to the logical structure rather than merely to a geometric location. The ISO-approved clarification numbered 741 in the interactive features errata distinguishes the informational SE association of an outline item from the mechanism used for actionable structure destinations. A producer should not assume that associating an outline with a structure element automatically creates structure-based navigation.

## An outline is not an accessibility tree

A useful outline expresses the conceptual organization of a publication. It does not replace tagged reading order, heading semantics or accessible link descriptions. A screen-reader user who navigates to the right chapter must still be able to understand the content on arrival.

The W3C's [PDF2 technique](https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2) treats bookmarks as a way of helping readers locate sections of longer tagged documents. Its checks address both availability and correctness of navigation. This is a useful distinction: the presence of outline entries alone is not a meaningful outcome. The technique is advisory, not a universal requirement that every PDF contain bookmarks, nor a sufficient basis for asserting WCAG conformance.

Generating an outline from headings can improve consistency when the heading structure is already meaningful. Generating one from font size is more precarious. A large pull quotation may not constitute a section; a small heading may mark an important exception. A system that has no access to the authoring structure should distinguish inferred navigation from navigation explicitly supplied by the author.

One practical consequence concerns revisions. A change in the wording of a section title can propagate to the printed contents page, the bookmark title and a heading in the tag tree. Their representations need not be literally identical, but an editing system should recognize that they express related concepts. If a title changes only in the navigation pane, the reader may begin to distrust the rest of the outline.

## Verification must test meaning, not just connectivity

Navigation verification has several layers. First, references must be syntactically resolvable within the relevant document revision. Second, the outline's graph must be consistent, including the boundaries and reciprocal relationships between siblings. Third, destinations must obey the rules of their particular type. Finally, the selected content and viewing intent must correspond to the editorial purpose of the item.

The final layer is the hardest because the intended target is generally not encoded in a second authoritative form. The synthetic experiment used unique text markers precisely to supply that independent reference. In a production assembly pipeline the corresponding evidence may come from a source map, an authoring model or an explicitly approved transformation manifest. It should not come solely from rereading the output destination that the pipeline just wrote.

A bounded traversal is also essential. Broken sibling pointers can create cycles. An outline hierarchy presented as a tree can contain shared or repeated objects. A recursive walk without a depth limit or identity tracking may consume unbounded resources. The validation result should identify the affected relationship; silently stopping after a fixed number of nodes can give the misleading impression of a successfully parsed document.

Actions add another dimension. Not every outline entry is an internal page destination. Some represent operations whose interpretation involves another document, a URL or a different action type. An assembly tool should classify these before applying an internal relocation rule. It need not execute an action to inspect whether its references conform to the supported document policy.

The same separation matters for incremental updates and signatures. Replacing an outline can change the apparent organization of a previously signed document without changing any of its page graphics. Whether the change is permitted or authenticated depends on the signed revision and applicable transformation policy, not simply on the absence of altered page pixels. Navigation validation should therefore use the object graph appropriate to the revision it is examining.

## What preservation really requires

There is a tension between preserving the source and making the assembled document coherent. Retaining every bookmark from each input may create redundant top-level headings; consolidating headings may make the document easier to navigate but conceal the boundaries between original sources. A precise document service must be able to express either policy rather than treating one of them as the universal meaning of merge.

The more useful design is to keep source navigation and output navigation distinct until the assembly choices have been resolved. Record which items are copied, which are renamed, which targets are omitted and which labels or coordinates are regenerated. Validate the resulting relationships against the assembly manifest. If the source contains ambiguity, carry that ambiguity into the decision record rather than converting it into an apparently authoritative destination by accident.

This is the point at which navigation becomes an architectural responsibility rather than a finishing operation. A reliable document engine preserves the reader's ability to find, interpret and cite the intended content under transformation. The bytes of a page are only one part of that contract; its relationships with the rest of the document are another.

[More about pdfShield](/projects/pdfshield/).
