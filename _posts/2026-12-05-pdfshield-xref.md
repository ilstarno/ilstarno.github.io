---
layout: post
title: "XRef tables, streams and the cost of finding an object"
description: "Why object resolution determines the reliability of every PDF operation."
archive_order: 72
---

A PDF reader has to answer a deceptively simple question before it can draw a line on a page: which object does this reference denote? The answer is not necessarily the object with the matching number that appears first in the file, nor the last textual occurrence of that number. It depends on an index, a history of changes, and the interpretation of a reference within that history.

This is what makes cross-reference processing interesting as a problem in computer science. The underlying medium is a sequence of bytes; the document that a reader presents is a graph of objects. Between them lies a mechanism for assigning identity to physical storage. A mistake at that boundary propagates outward into everything that depends on it, from the page tree and font resources to bookmarks, annotations and signature validation.

Cross-reference resolution is therefore not an isolated optimization inside pdfShield. It is a foundation on which the rest of a document engine depends. The right measure of an index is not just how quickly it produces an address. It must consistently identify the object appropriate to the document being interpreted.

## Identity is not a physical address

A relational database programmer is accustomed to distinguishing a primary key from the position of a row in a storage file. The same distinction is useful here. An indirect PDF reference identifies an object by an object number and generation number. A normal indirect object has a physical position in a file, but its identity does not need to change when a later revision replaces its definition.

This gives the format a useful kind of indirection. Several pages may reference a common resource dictionary; multiple appearances may reference the same font. Replacing a resource can change what many consumers observe without rewriting every reference to it. Sharing is represented in the graph rather than being inferred from repeated bytes.

Consider an editor that changes the document information dictionary while retaining the pages. In a conventional rewrite, the writer may serialize an entirely new file, calculate new addresses and emit a new index. In an incremental update, it may instead append the changed definition and an index recording the change. The existing page objects need not be copied. To the current reader, the document information has changed; to a reader of the earlier complete file, it has not.

An object number is consequently neither a permanent address nor a complete description of an object's lifetime. A normal replacement can retain the same generation. Reuse of a freed number involves generation handling; an old reference should not simply become a reference to an unrelated replacement. When a document has history, the relevant revision is part of the context in which an object is interpreted.

A useful internal representation distinguishes the reference presented by a caller from the record selected by the index and the decoded object returned by the parser. This is more than a matter of naming types. If callers are allowed to turn a reference into an arbitrary byte offset themselves, the meaning of the document starts to depend on which subsystem happened to ask the question.

## The index is part of the format, not an optional cache

The traditional cross-reference table is a textual index. Its subsections describe ranges of object numbers and their associated records. The records distinguish allocated entries from free entries; for a regular allocated object, the offset locates its definition in the physical file. The associated trailer connects the index to such essential structures as the catalog.

An index of this kind resembles a directory for a heap-organized storage system, but it is embedded in an exchange format. The consumer has to interpret a directory created by somebody else, potentially on a different operating system, using a different implementation and different assumptions about resource availability.

A strict reader should distinguish a missing index record from an invalid record and from one that explicitly represents a free object. These states have different meanings. A missing record in a later revision may permit consulting an earlier revision. An invalid offset is a structural problem. An explicit deletion is not an invitation to search for a more convenient older definition.

This distinction is important in a revision chain. A dictionary of only successful lookups is not enough to represent the meaning of a document if it forgets the records that prevent older definitions from becoming visible. In database terminology, deletion markers carry information even though they do not represent live data.

There is also a distinction between the index and the reachability of an object. An allocated object can be unreachable from the catalog; the fact that a definition occupies storage does not establish that it participates in the current page tree. A document reader may have reasons to inspect unreachable material for diagnostics, but that inspection should not alter the interpretation of reachable objects.

These separations allow extraction, rendering and inspection to agree without requiring them to visit the graph in identical orders. A renderer can begin with the pages, a bookmark inspector with the outline tree, and a metadata reader with the information and metadata structures. The particular route through the graph should not decide which definition of a common object they receive.

## What changed with PDF 1.5

Cross-reference streams introduce a different representation of index records, and object streams introduce a different representation of object storage. These are related changes, not synonymous ones.

An object stream collects eligible non-stream objects in a single stream. A compressed-object index record identifies a container and an ordinal within it, rather than a standalone definition at a physical file position. The word compressed in this context describes the form of storage even if the container is not encoded with a compression filter.

A cross-reference stream can describe both ordinary objects and objects stored in containers. Its record layout is expressed by field widths and ranges of object numbers. A reader therefore has two kinds of work: interpreting the index representation, then following the appropriate storage representation to obtain the object.

| Index record | Meaning for object resolution |
| --- | --- |
| Free | No active allocated definition at this point in the index history |
| Ordinary allocated | Resolve a definition at the indicated file address |
| Contained object | Resolve the designated member of an object stream |

The distinction makes an implementation that models every index entry as an integer offset fundamentally incomplete. It can look adequate on a corpus consisting of older documents, yet have no way to express the identity of a contained object without introducing an implicit secondary mechanism.

The cross-reference structures also impose a bootstrapping constraint. A parser has to establish enough information to discover the document's ordinary objects before those objects can generally be resolved. Requiring arbitrary indirect lookups merely to decode the index would create a circular dependency.

The published [ISO 32000-2 corrections, clause 7.5.8](https://pdf-issues.pdfa.org/32000-2-2020/clause07.html) are instructive in this respect. They clarify which information must be directly available in cross-reference stream dictionaries and the treatment of encryption. They also clarify the meaning of Size across revisions. These are not minor editorial niceties: each determines the assumptions on which a reader can safely establish its first view of the file.

From an architectural standpoint, it is preferable to normalize the two index encodings into a common typed representation before exposing resolution to the remainder of the engine. The common representation should preserve differences in storage and source provenance, rather than hiding them behind a generic integer and hoping that later code can reconstruct the missing context.

## A small document, three physical representations

The difference between object identity and storage representation can be observed without a large corpus or a timing benchmark. A one-page document containing the text “Index experiment” provides a useful controlled example. The title in its information dictionary is initially Original.

Using PyMuPDF 1.26.7, the same in-memory document was serialized first with conventional cross-references and then with object-stream storage enabled. The original file was subsequently opened and its title changed to Revised using an incremental save. All four byte sequences, including the exact original prefix of the updated file, were read with pypdf 5.9.0 and PyMuPDF. The readers agreed on the expected title, page count and extracted text. PyMuPDF reported no repairs.

| Representation | File bytes | Final index address | Index form | Title |
| --- | ---: | ---: | --- | --- |
| Original | 749 | 517 | Table | Original |
| Object-stream serialization | 711 | 520 | Stream | Original |
| Incrementally updated | 960 | 786 | Table | Revised |
| Original prefix of update | 749 | 517 | Table | Original |

The second representation had four contained objects according to pypdf's compressed-object index. It required no change in the page text. The updated file began with every byte of the original, and its new trailer referred to the original index address. The incremental update increased the physical length by 211 bytes in this particular fixture. The rendered pixel samples of the three full representations were equal.

Pypdf also emitted a diagnostic concerning a non-zero-indexed cross-reference table during the run. Its strict reader nevertheless returned the expected data. That is a useful reminder that a reader's successful result, even in a mode called strict, is not in itself a certificate of complete specification conformance. The experiment establishes observable behavior for these library versions and these files. It does not adjudicate every allowed subsection layout.

The size difference between 749 and 711 bytes is not a meaningful general compression benchmark. The second serialization also enabled stream deflation. These variables were not isolated. What matters here is the persistence of a stable document interpretation across deliberately different physical organizations, and the change in the current information dictionary without changing any of the original bytes.

The [PyMuPDF saving API](https://pymupdf.readthedocs.io/en/latest/document.html) documents these distinct operations. The experiment uses an ordinary independent library rather than assuming that the terminology of a particular engine proves the behavior of the format.

## History and the meaning of absence

Incremental changes offer a useful comparison with persistent data structures. Imagine an initial document index containing a large number of entries and a subsequent update that changes only a small subset. The newer section describes differences in the index; the file retains the earlier material. An engine that wants to interpret the current document must combine the relevant information, while an engine that wants to interpret an earlier state must stop at the appropriate historical boundary.

For a simple non-hybrid revision chain, there is an important asymmetry between a positive result and an absence. A selected record for an object establishes its status in that revision, including whether it is free. A genuinely absent record can require further historical lookup. This is why a model that walks from the newest section backward but keeps only allocated records is insufficient: it erases the very state needed to interpret absence correctly.

The same distinction appears in log-structured databases and immutable map implementations. A deletion marker may consume space today because it prevents a value written yesterday from becoming visible again. That analogy explains the data-structure problem, not the entire PDF specification. Database compaction can often discard historical versions after a retention boundary. A document writer may have contractual or archival obligations to preserve earlier bytes and a validator may need those bytes to understand a signature.

A history-aware reader should separate the selected document state from the parsed index sections that contribute to it. A useful API allows callers to ask for the current view or for a specified historical view. It does not require every caller to understand revision traversal. At the same time, provenance should remain available to an inspector: a surprising result is much easier to diagnose when the engine can identify the section from which its interpretation came.

## Hybrid references are a compatibility contract

Hybrid-reference files complicate the otherwise appealing picture of a linear history. They combine conventional and stream-based indexing within a revision. The mechanism made it possible for older readers to continue consuming a portion of the document while newer readers could access additional structures. Backward compatibility here was not simply a question of whether a program recognized a new file extension; it was a question of what portion of the same logical graph could be presented.

This matters because a conventional index and a cross-reference stream need not merely be two interchangeable encodings of one isolated map. Their relationship is part of the compatibility mechanism. The published PDF Association [terminology glossary](https://pdfa.org/glossary-of-pdf-terms) distinguishes this use from a file that happens to employ the two index encodings in separate revisions.

There is a particularly revealing ambiguity in the discussion of conflicts. [Issue 237 in the PDF specification errata repository](https://github.com/pdf-association/pdf-issues/issues/237) records disagreement about the interpretation of same-revision entries. Several participants distinguish a record in the conventional section of the current revision from a record in an earlier revision. Meanwhile the [qpdf implementation notes](https://github.com/qpdf/qpdf/blob/main/manual/object-streams.rst) describe an overlay procedure for the supplementary stream. The discussion remained open when consulted; implementation documentation and a proposed interpretation are different kinds of evidence.

A serious interoperability test suite needs to distinguish such cases rather than treat hybrid support as a single checkbox. For ordinary writer-generated documents without ambiguous conflicting entries, this distinction may be invisible. For archival or validation software, it is an architectural question: compatibility decisions should be explicit and reproducible, not an accident of which hash map was populated first.

A reasonable engineering distinction is between accepting an interoperable, unambiguous representation and making an authoritative claim about one whose interpretation is disputed. An inspection tool may expose the disagreement; a workflow that issues a definitive validation result needs an explicit policy for it. Neither policy should silently choose a different document view depending on whether a caller requests a page, an outline or a signature.

## The economics of a resolved index

There are several plausible strategies for constructing the active view. A reader can resolve references lazily by searching the historical index sections as needed. It can flatten the relevant history into a single map at open time. It can also keep immutable section data and construct a view that shares much of its representation with other views.

These choices have different costs. Let R be the number of applicable sections, E the number of records across them, U the number of distinct indexed identities, and Q the number of reference resolutions requested by a consumer. Assume that each individual section supports a constant expected-time lookup. Under a simplified model, a repeated historical search can require up to R section lookups per resolution, giving work proportional to QR. A flattened hash index requires a pass proportional to E and subsequently an expected constant amount of index work per lookup, giving work proportional to E + Q. Neither expression includes reading, decompressing or parsing the object itself.

The comparison suggests a useful question: how many objects is the application likely to resolve? A metadata-only operation can need very few references, whereas rendering a long document or conducting a comprehensive validation may ask the same index thousands of questions. There is no reason for these workloads to have identical opening strategies.

For an illustrative history of 100 sections with 100,000 total index records, a workload that makes only ten lookups may not benefit from building a fully flattened table solely to avoid section probes. A workload that repeatedly consults a deep history can have a different balance. These figures express operation counts under assumptions; they are not measurements of elapsed time.

| Strategy | Principal cost | Useful property |
| --- | --- | --- |
| Lazy section lookup | Repeated section probes | Defers work for narrow queries |
| Flattened active index | Up-front construction and storage | Amortizes repeated lookups |
| Shared historical views | More complex ownership and lookup rules | Avoids independently copying unchanged history |

There is another practical complication: a file can advertise a very large object-number range without containing a corresponding population of useful objects. Allocating a dense array solely because of a declared upper bound confuses a namespace with a resource commitment. A dense representation can be excellent for well-populated, bounded indexes, but the choice needs to follow validated cardinality and memory budgets. A sparse representation has its own overhead in allocation, hashing and locality.

The right answer is not necessarily to choose one implementation for every file. A document engine can choose a representation based on observed structure while preserving the same resolution semantics. The observable object graph must not depend on whether an optimization was selected.

## The index is only the first memory boundary

With contained objects, repeated resolution can involve a second index and decompression of a container. An application that asks for one dictionary may have to decode storage that contains many other dictionaries. A cache of parsed containers can make repeated requests inexpensive, but it can also retain a great deal of memory for objects that no further operation will use.

An engine therefore needs to account separately for raw file access, index construction, decoded stream data and parsed objects. Measuring only the time spent looking up object numbers obscures potentially dominant costs. An efficient reader might map a file rather than copy it, parse the index eagerly but decode large streams lazily, and release decoded containers when no remaining consumer holds a reference to them.

The lifetime of a historical view is important here. A cache keyed only by object number can return an object decoded for another revision. A cache that treats all views as isolated can unnecessarily duplicate immutable data. Sharing physical storage and sharing semantic identity are separate decisions. A decoded value may be reusable across views only when its underlying definition and applicable interpretation remain the same.

These observations also explain why comparing document engines solely by time to open a file is unsatisfactory. One engine may do almost all of the work during opening; another may defer it until the first page is rendered. A comparison needs to include the completed operation, correctness of the result, peak memory and the amount of work that has been deferred.

## Compatibility, repair and evidence

A format with decades of producers cannot be understood solely through perfectly serialized examples. Documents with incomplete or inconsistent index information exist, and users often need access to their contents. A reader that attempts recovery can offer genuine value: a page that would otherwise be inaccessible may become readable.

Nevertheless, recovery is an inference about a damaged representation, not an ordinary proof that the representation has a unique correct interpretation. A tool that performs repair should retain diagnostics and distinguish the recovered view from an authoritative interpretation. In particular, success at opening or rendering a document does not establish that its signature, archival profile or business semantics are valid.

There is a productive tension here between strictness and accessibility. A viewer has reasons to present recoverable content; an archival or signature-validation workflow has reasons not to silently accept an inferred document state. They can share parsing infrastructure while exposing different policies. The policy belongs to the operation's contract, not to an undocumented side effect of whichever parser happens to run first.

A meaningful test program would include genuine documents from independent producers, intentionally bounded synthetic fixtures, historical views, cross-reference encoding changes and resource-limit cases. It should check selected object identities and error classifications as well as rendered results. A pixel comparison is valuable, but the title experiment illustrates its limits: identical pixels can coexist with different current metadata.

Cross-reference processing is ultimately a problem of establishing a stable interpretation under changing storage. Everything that follows assumes the interpretation is coherent. If it is, the engine can improve locality, choose appropriate caches and optimize access patterns without changing the document. If it is not, faster resolution merely accelerates the production of inconsistent results.

[Strict PDF parsing](/blog/pdfshield-strict-parsing/) · [Incremental updates](/blog/pdfshield-incremental-invariants/) · [Revision-aware signature validation](/blog/pdf-incremental-updates/) · [ISO 32000](https://pdfa.org/resource/iso-32000-pdf/).

[More about pdfShield](/projects/pdfshield/).
