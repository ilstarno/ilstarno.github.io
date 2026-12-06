---
layout: post
title: "AcroForms: the document as an interactive data model"
description: "Why field identity and widget appearance must be managed independently."
archive_order: 67
---

A document can contain an entirely plausible answer to a question without showing that answer to the person who reads it. This is not an exotic consequence of cryptography or a failure of optical character recognition. It follows directly from the architecture of interactive PDF forms. The value of a field and the drawing that represents the value occupy different places in the file. A program can change one without changing the other. Another program can correctly extract the new value while a reader continues to display the old one. Both programs may be doing exactly what their respective interfaces promise.

That distinction is the starting point for thinking about AcroForms as a data model rather than as an extension of page drawing. A document produced by an enterprise process must often serve several audiences at once: a person reviewing the result, software importing the answers, a service preparing the document for signature, and eventually an archive that must preserve an intelligible record. There is no reason to assume that these audiences consume the same representation. A correct document pipeline has to maintain the relationship between representations, not simply generate each of them independently.

## The field is not the rectangle

The page model of PDF is primarily concerned with drawing. A rectangle described in page coordinates tells us where something appears, not what it means in a business transaction. A form field adds identity and state to the document; the widget annotation connects that identity to the page.

At the document level, the interactive form dictionary is reached through the catalog's /AcroForm entry. Its /Fields array provides the roots of a hierarchy. A field may carry a partial name (/T), its type (/FT), its current value (/V), a default value (/DV) and flags describing how it behaves. A nonterminal field can organize descendant fields; a terminal field can have several associated widgets. Widget annotations belong to the pages on which their controls appear. A field and its only widget can also be represented by one combined dictionary. A reader therefore cannot infer the logical structure merely by counting dictionaries or rectangles.

The [pypdf 5.9.0 form documentation](https://pypdf.readthedocs.io/en/5.9.0/user/forms.html) provides a useful concrete account of these two traversal paths. The document-level field tree answers questions about values, while the page annotation arrays provide access to individual controls. A radio group is a particularly clear example: enumerating controls returns the buttons, whereas enumerating logical fields returns the group.

Imagine a two-page dispatch authorization. The reference code appears beside the shipment description on page one and again above the acknowledgment on page two. There should be one reference code, not two independent data items that happen to have the same label. Conversely, a sender's city and a recipient's city should be independent even if both controls are labeled City. Coordinates, visual labels and the unqualified final component of a field name are insufficient as keys.

| Logical identity | Page placement | Meaning |
| --- | --- | --- |
| shipment.reference | Pages 1 and 2 | One value, two presentations |
| sender.city | Page 1 | One independent value |
| recipient.city | Page 1 | A different independent value |

A suitable internal model represents the field once and associates its presentations with it. It must still preserve the underlying PDF object references: imported documents do not necessarily follow a generator's preferred naming conventions. Fully qualified names provide the external interface for data mapping, while object references and the effective hierarchy provide the internal structural evidence. Conflating those forms of identity makes round-trip editing fragile.

The published [ISO 32000-2:2020 corrections to clause 12](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html#1274-field-dictionaries) are instructive here. The correction to Table 226 makes the partial field name optional rather than mandatory. An importer that treats every dictionary without /T as a field to discard or a structural error is imposing a stronger rule than the corrected specification. A useful validation report distinguishes a genuinely ambiguous mapping from a permissible unnamed node. It must also distinguish an attribute stored locally from an effective attribute obtained through inheritance.

## Two graphs that need to agree

Consider the reference field again. Its field tree and its page placements can be expressed as two views of the same object graph:

    Catalog -> AcroForm -> Fields -> reference (field)
                                       | Kids
                                       +-- widget A <-- Page 1 Annots
                                       +-- widget B <-- Page 2 Annots

The arrows from pages and from the field have different purposes. The page owns the placement; the field supplies the logical relationship. Each widget in turn refers to an appearance describing the way it should be drawn. A writer must be capable of navigating from either side without losing the other.

This has consequences for operations that seem unrelated to forms. Copying a page into a new document can copy its annotations yet omit the form hierarchy needed to interpret them. Combining two templates may introduce identical fully qualified names that originally referred to different data. Removing the last page of a document can leave a field without a visible presentation. In some workflows such a hidden value is intentional; in others the removal is evidence of a broken transformation. Whether the field should survive is a decision about the document's data contract, not about the geometry of the page.

A page merger consequently needs an explicit identity policy. Namespacing fields by source template is often appropriate when the inputs represent independent transactions. Merging fields may instead be desirable when separate pages deliberately repeat a common value. A default that silently chooses between these interpretations would make the result depend on the accident of naming. The application should state which fields may be unified, and the merge should reconcile their types, values, flags and other relevant attributes rather than merely rewriting names.

There is a similar distinction between repair and interpretation. If a malformed document contains widgets that are not reachable through its field tree, reconstructing a plausible tree may make the document editable. It cannot necessarily recover the original intermediate names or the intended relationships. A repair report should preserve what was inferred and what was actually present. For an unsigned working copy, repairing and renaming may be an acceptable workflow. For a signed historical record, a repaired object graph must not replace the original as the evidence of what was signed.

## A controlled experiment in inconsistent state

To isolate the problem from the behavior of high-level form-filling APIs, a small synthetic PDF 1.7 fixture can be assembled directly from ordinary PDF objects. The fixture has two pages of identical size, each with a widget at the same coordinates. Both widgets refer to a single text field called reference. Each widget has its own normal appearance stream. The initial field value is ALPHA, and both appearance streams draw ALPHA. The form explicitly sets /NeedAppearances to false.

Four variants differ only in the chosen text in the field value and the two appearance streams. The following results were obtained using pypdf 5.9.0 in strict reading mode for field extraction and PyMuPDF 1.26.7 for rasterization. Page raster samples were hashed and compared against the two consistent reference cases. The letters A and B identify equality with the ALPHA and BRAVO reference renders respectively.

| Variant | Extracted field value | Page 1 raster | Page 2 raster | Widget counts |
| --- | --- | --- | --- | --- |
| Original | ALPHA | A | A | 1, 1 |
| Value only changed | BRAVO | A | A | 1, 1 |
| Value and first appearance changed | BRAVO | B | A | 1, 1 |
| Value and both appearances changed | BRAVO | B | B | 1, 1 |
| Partial variant flattened | No field | B | A | 0, 0 |

All assertions passed. In particular, the value-only variant produced the same page raster samples as the original despite the different extracted value. The partial variant matched the updated reference on page one and the original reference on page two. These were separately constructed fixtures, not claims about what a particular library's ordinary form-update function does. The renderer may behave differently when a user actively edits a widget, when a different appearance policy is specified, or when another viewer regenerates missing or stale content.

The experiment is more revealing than a test that simply verifies a form can be filled. It establishes a counterexample to the assumption that a successful value extraction is evidence of consistent presentation. It also establishes that a raster regression test alone cannot detect a change to logical state when the appearance remains unchanged. The appropriate tests are complementary: inspect the field hierarchy, inspect the appearances and render the relevant pages.

The fixture intentionally uses a single ordinary text field, an ASCII value, a built-in font and a simple untransformed appearance. It isolates a structural property. It does not establish full conformance, accessibility, Unicode shaping, signature behavior or performance. The executable fixture builder and its observations are retained with the repository's engineering records so that the experiment can be repeated with other parsers and renderers.

## Appearance generation is a compilation problem

A field value is not normally a set of ready-made graphics instructions. A text appearance requires decisions about fonts, text metrics, color, positioning, clipping and the coordinate system of a form XObject. A multiline control needs layout; a comb field has constraints on the distribution of characters; a choice control may show a label different from its stored export value. A checkbox may select one of several named appearances rather than generate text at all.

The conceptual distinction is similar to compiling source code into executable instructions. The field is the source representation, while the appearance is a target representation specialized for a particular placement. The analogy is useful because it explains why caching an appearance by field value alone is incorrect. Two widgets for the same text field may have different widths, rotations, fonts or surrounding graphics. Both must communicate the same data, but their drawing instructions need not be identical.

The published corrections in ISO 32000-2 clause 12.7.4.3 describe the update of existing variable-text appearances. They preserve existing stream resources in the event of a resource-name collision and specify a replacement within the relevant marked-content sequence. These details matter in an imported template: a naive writer that recreates an appearance from scratch can lose a customized border or background, while a writer that blindly replaces a local font binding with the form's default resource may alter the interpretation of existing graphics.

There are two defensible approaches, depending on the contract. A generator that owns the entire template can deterministically build appearances from its own layout description. An editor that promises to preserve existing visual details should instead recognize what it is entitled to modify and preserve surrounding appearance content and resource scopes. Unsupported appearance structures should be reported rather than transformed as if they were ordinary generator-owned templates.

Leaving appearance construction to the next viewer can be reasonable in an intentionally interactive drafting environment, where the next step is user editing. It is a poor default for a pipeline that expects a stable handoff to a reviewer, printer or archive. Different viewers can choose different fonts, fallback rules or field behavior. The [iText 8.0.3 API documentation](https://api.itextpdf.com/iText/java/8.0.3/com/itextpdf/forms/PdfAcroForm.html) explicitly identifies /NeedAppearances as deprecated in PDF 2.0. A compatibility option for older documents is therefore not a substitute for generating appropriate appearances in a modern writer.

Typography imposes its own constraints. A value can be represented in the PDF string model and still fail to render satisfactorily if the chosen font lacks a necessary glyph or the shaping process cannot represent a script correctly. A long string might be valid according to the form's data rules and still exceed a particular widget's available space. A policy for overflow, font selection and fallback is part of document production. Shrinking every answer until it fits may preserve all characters while defeating legibility. Truncating the drawing may preserve layout while withholding information from the reader. Neither is a universally correct choice.

## Buttons and choices are not Boolean strings

A text-oriented form library may be tempted to expose every field through a dictionary of string values. This makes integration easy at first and difficult when the document's types matter.

A checkbox uses a button field and a widget appearance state. Its on-state name is not necessarily Yes. A radio group has one logical selection and several widget states. A choice field can associate an export value with a displayed option, and in an appropriate multiselect configuration can represent more than one selection. A signature field has a fundamentally different value structure. Treating all of these as arbitrary text erases information that a serializer needs to maintain.

The correction to ISO 32000-2 clause 12.7.5.2.4 is especially relevant: it distinguishes the parent radio field's value from the individual widget's appearance state when determining how the latter should be drawn. A validator can identify inconsistent selection semantics without assuming that a renderer must ignore the selected appearance. The two representations have separate roles even when they are expected to be coherent.

A typed import interface can expose text, checkbox choices, radio choices, lists and signature references without forcing callers to handle raw PDF dictionaries. It should still retain the original export names and distinguish an absent value, an explicitly empty value and a default. Those distinctions determine whether an update means leave unchanged, clear or reset. For checkboxes, the allowed selections can be derived from the available states rather than guessed from a translated visible label. A malformed or ambiguous mapping should not be resolved by silently choosing the first option.

## Updating the document as one coherent operation

Suppose a batch changes k logical fields and each field i has w(i) affected widgets. Define A as the sum of those widget counts. Once a validated index exists, locating the target fields and visiting the affected widgets can be modeled as O(k + A) expected traversal work with hash-based lookup. This does not include the cost of typography, decoding or writing PDF streams. It is an architectural bound for the traversal, not a measured throughput claim.

Without a reverse index, a program that scans all W widgets for every changed field may instead perform O(kW) inspections. For a large document, that can be unnecessary even when the number of changes is small. The index consumes memory and must be invalidated if the structure changes; its benefit is proportional to the number and locality of subsequent editing operations.

There is a deeper correctness obligation than the traversal cost. A field and its related presentations should be prepared as a single logical update. If building one appearance fails, publishing the new value with only some appearances updated leaves the document in precisely the state demonstrated above. A service can prepare a new object graph, validate the affected relationships, serialize a temporary artifact and publish it only after the required checks succeed. Incremental PDF writing can preserve previous bytes but does not by itself make a filesystem replacement or a distributed publication atomic. Storage durability and document-level consistency are distinct requirements.

Where edits occur concurrently, the source revision also matters. An update calculated from one version of a form should not be blindly applied to another version whose field tree or appearance resources have changed. A revision identifier and explicit conflict policy allow the system to reject or reconcile stale updates. There is no benefit in making the appearance generator fast if its output can accidentally be attached to the wrong revision.

## Flattening is not validation

Flattening changes the purpose of the artifact. A widget's drawing becomes part of ordinary page content, and the interactive field structure is removed or adjusted. PyMuPDF's [Document.bake documentation](https://pymupdf.readthedocs.io/en/latest/document.html#Document.bake) describes this transformation and notes the loss of information beneath the appearance.

In the experiment, flattening the partially updated variant preserved both page raster samples exactly while eliminating the logical field and both widgets. Page one still displayed BRAVO and page two still displayed ALPHA. The original machine-readable contradiction was no longer accessible through the form interface. The visible contradiction survived.

This is a strong reason to validate before flattening. A flattened record is often treated as final precisely because it no longer offers the familiar mechanisms for editing form values. That perceived finality should follow the consistency check, not replace it. Nor is flattening a security boundary: removing interactive controls does not establish that all sensitive historical bytes have disappeared, that the document is immutable, or that it has a trustworthy signature. Those properties require separate analysis of serialization, revisions and cryptographic evidence.

In a workflow requiring both machine-readable data and a stable final presentation, keeping the completed interactive source alongside a distinct rendered derivative may be preferable to forcing one document to serve incompatible roles. A stable association between the two artifacts, such as a manifest containing their digests and a record of the conversion, can establish which input produced which derivative. Such a manifest is not itself a digital signature unless it is authenticated by an appropriate mechanism. If the original PDF is signed, its existing signature must be evaluated against its signed revision; a flattened derivative is a different artifact.

## Accessibility is a third view of the data

A document can be consistent for a sighted reader and a field extractor while remaining difficult to use with assistive technology. The [W3C technique PDF12](https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF12) explains the importance of exposing the accessible name, role and state of controls. In particular, the alternate field name supplied through /TU has a different purpose from the internal field name /T. A useful integration identifier is not automatically a useful spoken label.

The distinction becomes important when templates are translated. A field identity such as shipment.reference can remain stable for application mapping, while its visible label and accessible description change with the language of the document. Using the displayed label as the database key makes localization a schema migration. Using the database key as the accessible label burdens the reader with an implementation detail.

The order of fields also has to make sense to a person navigating them. Document structure, page navigation order and visual order can diverge. Testing a form by extracting its values or comparing its pixels therefore does not establish accessibility. A serious test plan includes inspection of the accessible structure and actual interaction through relevant assistive technologies. WCAG techniques are useful evidence of how to address specific accessibility criteria, not a complete PDF/UA certification procedure.

## What should a form engine promise?

The essential property of an AcroForm implementation is not the number of controls it can place on a page. It is the ability to preserve meaning across the transitions the document will undergo. A field must remain identifiable after import. Its value must survive export and reimport with the correct type. Each presentation must communicate the effective value. Accessibility information should remain meaningful. Transformations that discard interactivity must be intentional, and signed historical bytes must not be silently reinterpreted as the result of a repair.

A conformance matrix for an engine should accordingly cover repeated widgets, merged dictionaries, inherited attributes, ambiguous names, custom appearance resources, radio and checkbox state transitions, multilingual text, page extraction, merge conflicts, reset behavior, flattening and revision-aware validation. For each case, one should identify the evidence needed: object inspection for relationships, typed extraction for values, independent rendering for appearances, and appropriate interaction tests for accessibility. A synthetic fixture can reveal a counterexample; a representative corpus is needed to investigate interoperability. A product-level claim needs results from that product.

The architectural distinction matters for [pdfShield](/projects/pdfshield/) because interactive document production involves both a structured data contract and a graphical one. Designing an engine around either contract alone is insufficient. The interesting engineering work lies in maintaining their agreement under edits, imports and changes of representation, without pretending that their individual properties are interchangeable. A correct-looking rectangle is an output of that work, not its definition.

## References

- ISO 32000-2:2020, clauses 12.5 and 12.7; [published corrections to interactive features](https://pdf-issues.pdfa.org/32000-2-2020/clause12.html). The linked document contains corrections, not the entire normative specification.
- pypdf 5.9.0, [Interactions with PDF Forms](https://pypdf.readthedocs.io/en/5.9.0/user/forms.html).
- iText 8.0.3, [PdfAcroForm API](https://api.itextpdf.com/iText/java/8.0.3/com/itextpdf/forms/PdfAcroForm.html).
- PyMuPDF, [Document API](https://pymupdf.readthedocs.io/en/latest/document.html#Document.bake).
- W3C Web Accessibility Initiative, [Technique PDF12: Providing name, role, value information for form fields](https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF12).
