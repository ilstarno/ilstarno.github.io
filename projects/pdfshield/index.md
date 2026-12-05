---
layout: default
title: pdfShield
description: Document intelligence, agentic contract workflows, document generation and electronic signatures for business applications and AI agents.
---
# pdfShield

## Complete PDF infrastructure for applications and AI agents.

pdfShield connects documents, structured business data and agreement workflows. It is the document infrastructure behind our upcoming SaaS platform, built to compete directly with DocuSign, PandaDoc and PDF Butler on quality and price.

The enterprise PDF engine is complete and operating in production. Commercial distribution of the SaaS and developer SDKs is a separate release milestone.

## Document quality without compromise

pdfShield generates visually refined, complex business documents: proposals, contracts, reports and multi-page forms, with precise typography, tables, structured layouts, interactive form fields and signature support. The aim is to preserve the quality of professionally designed documents while making generation repeatable from business data.

In our development evaluations, pdfShield outperformed DocuSign and PDF Butler in generation performance and output file size for the workloads evaluated. The engine combines document quality with efficient generation and compact output.

## A complete PDF engine

pdfShield supports the PDF specification across document versions, including existing document reading, generation, interactive forms, annotations, metadata and digital signatures. The completed engine also incorporates an embedded OCR model for recognizing text in scanned documents.

| Capability | Application |
|---|---|
| PDF reading and parsing | Inspect existing documents and their internal structures |
| Document generation | Produce sophisticated multi-page documents with precise layouts |
| Forms | Read and generate interactive document fields |
| Annotations | Work with document annotations and review information |
| Metadata | Read and manage document information |
| Electronic signatures | Prepare and process supported signature structures |
| Embedded OCR | Recognize text in scanned documents |
| Structured data | Connect document information with business applications |

## PDF capabilities and standards

PDF is an object-based document format, not simply a collection of rendered pages. pdfShield brings document structure, rendering, interactive content and signing into a single native engine.

### Document structure and navigation

| Area | Technical scope |
|---|---|
| Cross-reference structures | Traditional xref tables, cross-reference streams, hybrid references and revision chains |
| Object model | Indirect objects, dictionaries, arrays, streams and compressed object streams |
| Document revisions | Incremental updates, object replacement and preservation of existing byte ranges |
| Page structure | Page trees, inherited resources, page boxes and coordinate transformations |
| Bookmarks | Document outlines, hierarchical navigation and destinations |
| Metadata | Document information dictionaries and XMP metadata |

### Interactive documents

AcroForms, annotations and document navigation are essential to business documents that must remain useful after generation.

| Area | Technical scope |
|---|---|
| AcroForms | Text fields, checkboxes, radio buttons, choice fields, buttons and signature fields |
| Form presentation | Widget annotations, field hierarchies, appearance streams and field values |
| Annotations | Text, links, highlights, markup, stamps and review information |
| Navigation | Bookmarks, named destinations and document links |
| Document generation | Typography, embedded fonts, images, vector graphics, tables and pagination |

### Signatures and electronic seals

Digital signatures and electronic seals use cryptographic evidence to protect document integrity and establish the identity associated with a signing operation. Their legal meaning differs: signatures relate to natural persons, while electronic seals can establish the origin and integrity of data associated with legal persons.

The production engine supports signature fields, ByteRange coverage, CMS signature containers, incremental signing and visible signature appearances. Certificate chains, OCSP, CRLs, trusted timestamps and PAdES profiles belong to the wider signature trust architecture.

### PDF standards

| Standard | Scope |
|---|---|
| PDF 1.x / ISO 32000-1 | Historical PDF versions and PDF 1.7 document structures |
| PDF 2.0 / ISO 32000-2 | Modern core PDF specification |
| PDF/A-1, PDF/A-2, PDF/A-3, PDF/A-4 | Archival document requirements, ISO 19005 series |
| PDF/UA | Accessible PDF, ISO 14289 series |
| PDF/X | Print production, ISO 15930 series |
| PDF/E | Engineering documents, ISO 24517 series |
| PAdES | PDF advanced electronic signatures, ETSI EN 319 142 series |

pdfShield implements the document capabilities across these standards families. Individual profiles impose additional requirements on fonts, color management, metadata, accessibility, attachments, encryption or signature evidence.

## Competitive engineering

The competitive evaluation also includes PDFium and MuPDF, two established native PDF engines. In our development evaluations, pdfShield outperformed both on the workloads evaluated. These comparisons complement the evaluations against commercial PDF SDKs and document automation platforms.

The engine competes in the PDF SDK category with Apryse and Foxit, while the SaaS addresses document automation and agreement workflows served by DocuSign and PDF Butler.

Our development evaluations found superior document quality compared with Apryse and Foxit for the documents evaluated, alongside generation performance and output-size advantages over DocuSign and PDF Butler. pdfShield combines broad PDF specification coverage with native document generation, processing and embedded OCR.

## PDF to data. Data to PDF.

A PDF is often the boundary between two business systems. Information arrives in an agreement, invoice or report, but the receiving application needs structured data rather than a static file.

pdfShield provides a native document core for reading PDF structures and generating documents from structured JSON, HTML and Markdown. Our product direction extends this foundation into bidirectional document-to-data workflows, with explicit schemas and validation. The scope and fidelity of semantic extraction depend on the document and the supported extraction path.

- **Understand:** Read document structures and expose information for downstream processing.
- **Generate:** Transform structured inputs and templates into PDF documents.
- **Modify:** Apply supported document operations and validate the resulting structure.
- **Complete:** Connect document preparation with approval, recipient and signature workflows.

## Agentic contracts

An AI agent should be able to work with an agreement as a business object, not just a block of text.

Our agentic contract architecture connects document ingestion, structured extraction, template selection, document generation, validation, human approval, signature requests and lifecycle events. Agents can propose actions and prepare documents; authorized users retain control over consequential approvals and signatures.

### ChatGPT, Claude and other agents

Reading a document is different from operating on it. AI assistants can interpret PDF content, but complex document operations often require generated code, external libraries or separate services. pdfShield replaces that ad hoc implementation work with dedicated document tools, structured inputs and outputs, and repeatable generation.

An agent should be able to request a document operation directly, without writing Python to implement it. The document engine performs the operation; the agent concentrates on the business task.

The integration direction is to expose typed document tools through APIs and agent-compatible interfaces, including MCP, so assistants can request document operations without implementing PDF processing themselves.

Document workflow:

1. Receive an existing agreement and extract supported information into a defined schema.
2. Reconcile the extracted information with CRM records.
3. Prepare a new agreement from approved data and a versioned template.
4. Validate the document and present it for human review.
5. Initiate an authorized signature workflow and return status to the originating system.



## Native business integrations

### Salesforce

A native package experience is a priority. Generate documents from accounts, contacts, opportunities and custom objects, populate templates, prepare agreements and associate completed documents with their originating records.

### HubSpot

An embedded app experience is intended to connect contacts, companies and deals with document generation, recipient workflows and agreement status.

### Other business systems

The integration direction includes ERP, identity, storage, email and workflow systems. Explicit data contracts allow applications to exchange information without coupling their business logic to PDF internals.

## Two ways to use pdfShield

**SaaS:** Document automation, agreement preparation and electronic signature workflows for business teams.

**Developer SDKs:** Embed document processing and generation directly into applications independently of the SaaS platform.

## Where it helps

| Business process | Intended outcome |
|---|---|
| Sales proposals and quotes | Generate documents from CRM data |
| Contract operations | Connect preparation, review, approvals and signing |
| Incoming documents | Transform supported document information into structured data |
| Customer onboarding | Reduce duplicate entry and track completion |
| Operational reporting | Produce repeatable documents from application data |
| AI workflows | Connect document understanding with validated document operations |
| Software products | Embed document capabilities through SDKs |

## Engineering foundation

The native core is written in Zig and exposed through a C ABI, Rust, Go, C#, Java and PHP SDKs, and WebAssembly. The implementation language is secondary to the document capabilities it enables.

The engine passed 243 tests and five SDK conformance programs. On an Apple M4 Pro, four HTML rendering workloads achieved optimized warm median times of 1.81 to 3.33 ms. These timings measure native rendering; commercial comparisons evaluate document quality, generation performance and output size separately.

The engine includes a tested signing path. Cryptographic integrity, certificate trust, revocation and timestamp verification are distinct layers of document security.

## Research collection

- [Strict PDF parsing and the cost of repair](/blog/pdfshield-strict-parsing/)
- [Byte preservation in incremental PDF updates](/blog/pdfshield-incremental-invariants/)
- [Cryptographic integrity is not certificate trust](/blog/pdfshield-signature-trust/)
- [Memory ownership across six PDF engine hosts](/blog/pdfshield-ffi-ownership/)
- [Rendering HTML to PDF without a browser](/blog/pdfshield-native-html-rendering/)
- [Document generation and signing inside CRM workflows](/blog/pdfshield-crm-document-workflows/)
- [Revision-aware validation of PDF signatures](/blog/pdf-incremental-updates/)

- [AcroForms: the document as an interactive data model](/blog/pdfshield-acroforms/)
- [Bookmarks and the topology of a PDF](/blog/pdfshield-bookmarks/)
- [Annotations are not page content](/blog/pdfshield-annotations/)
- [Electronic seals and the identity of a business document](/blog/pdfshield-electronic-seals/)
- [PDF/A and the economics of long-term readability](/blog/pdfshield-pdfa/)
- [XRef tables, streams and the cost of finding an object](/blog/pdfshield-xref/)
- [PDF metadata and the identity of a document](/blog/pdfshield-metadata/)
- [Embedded OCR and the transition from pages to data](/blog/pdfshield-ocr/)
- [PDF specification coverage as an engineering architecture](/blog/pdfshield-pdf-specification/)
- [The economics of a native enterprise PDF engine](/blog/pdfshield-commercial-performance/)

## Release

The enterprise core is already in production. Public SaaS and SDK distribution, pricing and marketplace listings are separate commercial release milestones.
