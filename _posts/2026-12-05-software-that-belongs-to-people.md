---
layout: post
title: "Software that belongs to people"
description: "Local computing, ownership and the economics of dependence."
category: personal
topic: "Technology"
archive_order: 39
---

A photograph can survive the disappearance of the shop that printed it. A letter can survive the death of its author and the closure of the institution that received it. Digital objects possess a less obvious kind of durability. They may be copied without perceptible degradation, yet their usefulness can disappear when the software that interprets them, the account that authorizes access or the organization that maintains their surrounding infrastructure ceases to exist.

The resulting problem is not simply that computers depend on technology. A printed photograph also depends on materials, conservation and the conditions under which it is stored. The distinctive feature of some digital arrangements is that access to an object already in one's possession can remain contingent on a decision made elsewhere, long after the object was created. An apparently permanent record can become an indefinitely rented capability.

Ownership is an imperfect word for the collection of relationships involved. Copyright, contractual permission, possession of a copy and control of infrastructure are not interchangeable legal categories. A person does not acquire the copyright in a computer program merely by installing it. Nor does possession of a document necessarily grant the right to distribute everything it contains. Nevertheless, it is possible to ask a concrete engineering question without first resolving every legal question: which operations can the person continue to perform when the original supplier is unavailable?

## Possession and permission

The free software movement made an important intervention in this discussion by directing attention away from purchase price and toward the permissions granted to users. The [GNU account of free software](https://www.gnu.org/) distinguishes the ability to execute a program, inspect and alter it, share it and distribute altered versions. Its concern is with the relationship between people and the software they use, rather than the particular mechanism through which development is financed.

The [Open Source Initiative's definition](https://opensource.org/osd) likewise imposes conditions on licensing beyond making code visible. It requires, among other things, access to usable source and permission for redistribution and modification. A repository that can be inspected but not legally adapted should not automatically be treated as open source. Conversely, software can satisfy these requirements while being maintained and distributed commercially.

There is a practical distinction between these legal permissions and the capabilities of an operating system in the broader sense. A freely licensed application may depend on an unavailable compiler, an abandoned library or a remote service. An organization with permission to modify it might have no personnel who understand the relevant implementation. These difficulties do not negate the value of the permission. They establish that permission is one of several conditions for exercising meaningful control.

A proprietary local application can sometimes offer considerable independence in daily operation. Its users may be able to open existing documents without connectivity and move them to other applications through documented formats. It may nevertheless leave them dependent on the supplier for a security correction or compatibility with a future platform. Neither the location of execution nor the licensing arrangement, considered alone, describes the complete dependency.

It is useful to separate the following dimensions rather than assign a product a single score for independence.

| Dimension | Question that establishes it |
| --- | --- |
| Legal permission | May the user continue to execute, modify or redistribute the relevant software? |
| Possession | Are the necessary records and executable artifacts held independently of the service? |
| Interpretation | Is there sufficient documentation or an independent implementation to read the records? |
| Authority | Who controls the credentials, permissions and keys necessary for operation? |
| Maintenance | Can another party diagnose faults and maintain the software lawfully? |
| Substitution | Can an essential operation be transferred to a different implementation? |

A capability may satisfy one condition and fail another. An encrypted archive can be physically present and entirely inaccessible. An openly documented file format can contain information that its holder is not permitted to disclose. An independently maintained application may still obtain current market information from a single indispensable source. A useful description of autonomy identifies the particular dependency rather than concealing it behind a product category.

## A file is not necessarily a record

The difference between possession and interpretation becomes apparent in business records. An organization may export a spreadsheet containing every customer and still fail to preserve the history that explains its relationships with those customers. A row of current values cannot necessarily tell a future reader who approved a previous change, which version of a contract was effective at a particular time or why an obligation was suspended.

Imagine a small association that records membership and requests for assistance. Its database contains people, requests, attachments and decisions. Each request is linked to a person; each decision identifies the request and the person authorized to make the decision. Some requests contain supporting documents.

An export containing all four record collections could still be defective. If the identifiers are reassigned without preserving their relationships, there may be no reliable way to associate a decision with its request. If the exporter converts a timestamp to local time and drops its offset, events near a clock change can become ambiguous. If an attachment is represented by an expiring download address, the archive may be formally complete while lacking the underlying document.

The problem can be expressed as a simple constructed example.

| Record type | Original count | Export A | Export B |
| --- | ---: | ---: | ---: |
| People | 3 | 3 | 3 |
| Requests | 4 | 4 | 4 |
| Decisions | 4 | 4 | 4 |
| Attachments | 2 | 2 | 2 |
| Decisions linked to an existing request | 4 | 3 | 4 |
| Attachments containing actual file bytes | 2 | 0 | 2 |

Both exports contain thirteen records. Only the second preserves all the particular relationships and file contents tested here. Even that result does not establish that it preserves every property of the original system. The distinction is between testing a specified property of a migration and declaring the migration correct without defining what correctness means.

A sound transfer contract therefore needs to identify which information is authoritative, which is derived, which relationships are mandatory and which losses are acceptable. The semantics of an omitted value matter. A missing decision might mean that a request is pending; an explicit negative decision might mean that it has been rejected. Flattening the two into the same empty spreadsheet cell changes the meaning of the record.

Archival practice already recognizes important parts of this difficulty. The [Library of Congress's digital format sustainability framework](https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml) evaluates formats using factors that include the availability of specifications, adoption, internal documentation, technical restrictions and reliance on external systems. A complex format is not necessarily a poor archival choice, but preserving it demands an understanding of what is required to interpret it in the future.

Nor is preservation exclusively a question of choosing a format. [RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html), published in 2018, describes BagIt, a method of organizing files together with manifests for their transfer and preservation. Its checksums help establish whether the archived files match the manifest. They do not establish the accuracy of the records, their completeness relative to the original service or their meaning. A checksum can faithfully protect the bytes of an incomplete export.

These two perspectives complement one another. A transfer mechanism can protect an archive during movement; an archival format can support later interpretation; the application must establish the meaning of its own data. Treating one layer as a substitute for the others creates a false assurance of durability.

## Independence as a property of operations

A dependency is not equally important for every task. A document editor may require a remote service to obtain new templates while remaining able to open previously stored documents. A communications application cannot deliver a message to a remote recipient without some functioning communications infrastructure. It might still preserve existing conversations and allow new messages to be composed when the connection is unavailable.

The distinction becomes more precise when an application is examined in terms of its operations rather than its installed components. Consider three hypothetical actions: read an existing record, create a new local record and synchronize that record with another organization.

| Required resource | Read | Create locally | Synchronize |
| --- | --- | --- | --- |
| Stored records | Required | — | Required |
| Local interpreter | Required | Required | Required |
| Local writable storage | — | Required | Required |
| Local authorization | Required | Required | Required |
| Remote authorization | — | — | Required |
| Network connection | — | — | Required |

Under these assumptions, withdrawing the network leaves the first two operations available. Losing the local authorization capability disables all three. Replacing local authorization with mandatory remote authorization would change the result even if the application and records themselves remained on the device.

This is a more useful architectural observation than the claim that local applications are inherently independent. The placement of code is only one part of the dependency structure. The placement of authoritative state, authorization and cryptographic material can be more consequential.

Local authorization is not synonymous with removing security. An organization may legitimately need to revoke access for a departing employee or protect sensitive records on a lost device. Allowing indefinite offline access can conflict with these requirements. A system must establish whose authority is being exercised and what period of disconnected operation is appropriate. The question is whether remote dependence is necessary for the security objective or simply a consequence of how the product was organized.

The same distinction applies to encryption. A user who controls the relevant decryption material has a different recovery path from a user whose only means of decrypting a file is an account controlled by an external provider. Yet transferring all cryptographic responsibility to individuals creates its own risk: a lost key can make data permanently inaccessible. Recovery arrangements require a balance between confidentiality, availability and the authority to grant access. There is no universal configuration that maximizes all three.

## The economics of leaving

Economic theory offers an explanation for why a market with many suppliers may still provide limited practical choice. Paul Klemperer's 1995 [survey of competition under switching costs](https://doi.org/10.2307/2298075) examines the strategic importance of existing customers when changing providers imposes costs. A business may compete intensely to attract new customers while facing weaker competition for customers already committed to its system.

Software can generate this asymmetry without requiring an explicit contractual prohibition on leaving. Consider an institution whose staff have spent years learning a specialized workflow. Its records depend on a particular schema and its internal processes are connected through numerous integrations. Replacing the application may require retraining, validating a migration and maintaining two systems temporarily. The original choice constrains subsequent choices.

The distinction between beneficial specialization and avoidable dependence matters. Staff training is not necessarily a waste: a tool that supports skilled work may justify substantial learning. Integration can make an organization genuinely more productive. The existence of switching costs does not demonstrate misconduct. A more revealing distinction is between investments that retain their value when the supplier changes and investments whose value depends on staying with that supplier.

A migration capability has value even when it is never exercised. Its availability may influence the terms under which support is negotiated and the pace at which suppliers improve their products. More importantly, it can provide a response to an unexpected change in service conditions or to the discontinuation of a product. An organization that has never tested its exit path may discover too late that the apparent alternative was not operationally usable.

There is a corresponding argument for shared services. A specialist provider can spread maintenance and operational responsibilities across many customers. It may employ security and reliability specialists that a small organization cannot sustain independently. A local installation is not inherently less costly or more secure. The useful economic comparison includes the distribution of responsibility, the feasibility of replacement and the consequences of interruption, not simply whether the software runs on equipment owned by the customer.

The institutional objective should be credible alternatives, not universal duplication of infrastructure. Maintaining an independent reader for long-lived records is a different undertaking from replicating an entire live service. A small organization can sometimes protect the former without assuming the latter's operational burden.

## What legislation can and cannot establish

European legislation recognizes several distinct portability and interoperability problems. Article 20 of the [General Data Protection Regulation](https://eur-lex.europa.eu/eli/reg/2016/679) creates a personal-data portability right under specified conditions, including automated processing based on consent or contract. It is not a general entitlement to an application's source code, nor does it require that a different service reproduce every feature of the first one.

Chapter VI of the [Data Act, Regulation (EU) 2023/2854](https://eur-lex.europa.eu/eli/reg/2023/2854/oj) addresses obstacles to switching between data processing services. Articles 23 and 25 concern provider duties and contractual arrangements for switching or transferring eligible assets, including to customer-operated infrastructure where applicable. The distinction between eligible data and a provider's entire implementation remains important: access to records does not necessarily reproduce the service that processed them.

The [Software Directive, 2009/24/EC](https://eur-lex.europa.eu/eli/dir/2009/24/oj), takes a different approach in Article 6. It establishes a narrowly conditioned exception to authorization requirements for acts necessary to obtain information for interoperability with an independently developed program. It does not establish an unrestricted right to reproduce another program. Legal limits and technical feasibility remain separate questions.

The underlying architectural problem is not solved by declaring portability a right. A source provider and destination provider can agree on a syntax while disagreeing on semantics. A receiving application might lack a concept that the original application considers fundamental. For example, one scheduling system may represent recurring exceptions as separate events, while another derives them from rules. A correct transfer may require reconstructing equivalent behaviour rather than simply copying rows.

A legal provision can change incentives and establish obligations; engineering determines whether the implementation preserves the promised capabilities. Both are necessary in circumstances where independent operation is a meaningful objective.

## The difference between transferring a decision and transferring a rule

The Data Act makes a distinction that deserves more attention than the general promise of cloud portability. Article 30(1) concerns infrastructure services and requires reasonable efforts towards functional equivalence when moving to another service of the same type. Recital 86 limits the comparison to capabilities that the two services independently share. Article 30(2), by contrast, requires open interfaces for other data processing services. Neither arrangement amounts to a requirement that every destination application reproduce its predecessor. Article 31 also provides exceptions for certain bespoke and temporary evaluation services. These boundaries are visible in the [original Official Journal text](https://eur-lex.europa.eu/eli/reg/2023/2854/oj), pp. 23 and 57–58.

A useful distinction in Klemperer's account of switching costs (1995, section 2, pp. 517–518) is that some costs consume real resources, while others arise from the contractual allocation of benefits. The difference matters for software. Removing a charge for obtaining an archive does not remove the labour of reconstructing a business process. Equally, the existence of that labour does not justify an unnecessary restriction on obtaining the archive. The two obstacles require different responses.

Consider the association described earlier. Its approval procedure has changed. Under its first rule, one ordinary approval sufficed; under its replacement, two approvals by distinct authorized people are needed. Suppose the transition applies prospectively to newly submitted requests, with earlier requests remaining subject to the first rule. A replacement system obtains every request, approval and timestamp, but interprets all pending requests using only its current rule. The following constructed cases isolate the resulting error.

| Request's applicable rule | Distinct valid approvals | Expected outcome | Applying only the current rule |
| --- | ---: | --- | --- |
| Original | 0 | Pending | Pending |
| Original | 1 | Approved | Pending |
| Original | 2 | Approved | Approved |
| Replacement | 0 | Pending | Pending |
| Replacement | 1 | Pending | Pending |
| Replacement | 2 | Approved | Approved |

The destination disagrees in one of these six cases, despite receiving every approval. This is not an estimate of migration failures: the table is a complete enumeration of the stated approval counts and two rule versions. If a different migration exercise included only requests with zero or two approvals, every tested outcome would agree and the defect would remain undiscovered.

The error also illuminates an ambiguity in the term historical record. The association might want to recover the outcome that its former system recorded, in which case an authoritative decision record may suffice. It might instead want to resume an unresolved request, assess a disputed decision or correct an improperly attributed approval. Those operations require information about the applicable rule, its effective scope and the authority of the people involved. A historical outcome is not an adequate substitute for all the conditions under which it was reached.

It would be unreasonable to insist that a supplier surrender its entire implementation simply because a customer needs to preserve these facts. A documented representation of rules, their versions and applicable dates may permit independent interpretation without exposing proprietary source code. Conversely, a technically elegant export that excludes these relationships can leave a customer with records that are difficult to use for their intended purpose. The boundary between a supplier's implementation and an institution's own decision-making history deserves to be negotiated when the system is acquired, rather than discovered when it is withdrawn.

## Local artificial intelligence and the ownership of computation

Artificial intelligence makes these questions more visible because it separates several artifacts that are easily conflated. A model's parameters, the software executing it, the instructions and data supplied to it, the records created through its use and the tools it can operate are distinct. Possession of the runtime does not imply possession of the model. Possession of a model does not imply unrestricted permission to use or modify it. Retaining generated text does not necessarily preserve the process that produced it.

Local execution can remove a particular external dependency when the hardware can meet the workload's requirements and all necessary artifacts are available under suitable terms. It does not remove the need for hardware, energy, compatible software or maintenance. Remote computation can be a rational alternative when the workload exceeds the local machine's capabilities or when access to specialized infrastructure is important.

A useful architecture can allow a person to choose between these modes without unnecessarily losing existing work. A document-processing workflow could preserve the original documents, intermediate representations, selected model identifiers, tool calls and validation results independently of the remote inference interface. Another implementation might not reproduce the exact same output, but the original decisions and evidence could remain inspectable.

Reproducibility here is also a matter of degree. Retaining a model version and input does not establish deterministic reproduction across differing numerical kernels, random sampling arrangements or external tool responses. Sometimes retaining the output and the evidence used to accept it is more important than reproducing every intermediate computation. For other applications, especially those concerned with scientific comparisons, stricter reproducibility may be essential.

The value of local computing is consequently best evaluated at the level of the operation. A task that must remain available during connectivity failures has different requirements from one that needs information updated continuously by external institutions. A system that offers a deliberate separation between these operations gives its users more meaningful control than a system that forces them into a single mode regardless of the task.

## Testing the exit before it is needed

A recovery exercise offers a way to convert abstract claims about ownership into observable conditions. The [NIST contingency planning guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) situates recovery planning within the wider assessment of system and operational requirements. The same perspective can be applied to the continuity of a software capability when a supplier disappears.

A useful exercise begins with a bounded task: restore a set of records on an isolated machine, verify their relationships, and carry out a representative operation with a different implementation. The original service should not silently remain available to fill gaps. Otherwise, the exercise may test the service's present availability rather than the independence of the recovery path.

The recovery conditions should be selected before the exercise. If the aim is merely to read historical records, preserving every interactive feature may be unnecessary. If ongoing operation is required, the new system must accept changes and preserve relevant invariants. If an archive is used as evidence, provenance and access restrictions must survive the transfer. A successful demonstration of one goal should not be presented as a successful demonstration of the others.

Maintenance must also be considered over time. A restoration that succeeds today may depend on a runtime version that becomes unavailable later. Keeping a documented representation, tested readers and sufficient knowledge about the records reduces this uncertainty. It does not eliminate the need to maintain the preservation process itself.

There is a social dimension to this problem. Freedom to modify a program has limited practical value for a person who cannot perform or commission the modification. Shared institutions, communities and independent service providers can make that permission exercisable. Independence does not mean that everyone must become a software engineer. It means that the authority to choose assistance and the ability to transfer work are not necessarily monopolized by the original supplier.

The strongest form of ownership available in a particular situation is therefore not simply possession of an object. It is a credible continuity of the activities for which that object exists. Software that respects this principle does not have to reject remote services or commercial support. It has to distinguish the benefit provided by those services from the dependency imposed on the user's past and future work.

## References

- GNU, [Free software principles](https://www.gnu.org/).
- Open Source Initiative, [The Open Source Definition](https://opensource.org/osd).
- Library of Congress, [Sustainability Factors](https://www.loc.gov/preservation/digital/formats/sustain/sustain.shtml).
- Kunze et al., [The BagIt File Packaging Format (V1.0), RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html), 2018.
- Paul Klemperer, [Competition when Consumers have Switching Costs](https://doi.org/10.2307/2298075), Review of Economic Studies 62(4), 1995, pp. 515–539.
- [Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679), Article 20.
- [Regulation (EU) 2023/2854](https://eur-lex.europa.eu/eli/reg/2023/2854/oj), Chapter VI.
- [Directive 2009/24/EC](https://eur-lex.europa.eu/eli/dir/2009/24/oj), Article 6.
- NIST, [SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final), 2010.
