---
layout: post
title: "The day the Web became public"
description: "What CERN's 1993 licensing decision teaches about infrastructure and competition."
category: personal
topic: "Technology"
archive_order: 47
---

On 30 April 1993, CERN made a decision about software that had already been circulating outside the laboratory. It relinquished its intellectual property rights in three basic components of the World Wide Web. The decision did not inaugurate the Internet, invent hypertext or make every document on the network public. Its importance lay elsewhere: an institution had developed a promising means of sharing information and removed an obstacle to its independent reproduction.

The distinction between invention and dissemination matters. A working technical system establishes that an idea can be realized. A system that unrelated organizations can reproduce, extend and use without negotiating with its original developer establishes the possibility of an infrastructure. The history of the Web is a particularly instructive example of the distance between those two achievements.

## A problem of institutional memory

The original [Information Management proposal](https://www.w3.org/History/1989/proposal.html), written by Tim Berners-Lee in March 1989, is worth reading as a document about the organization of scientific work. The immediate concern was not electronic commerce or the creation of a universal consumer medium. It was the difficulty of preserving and retrieving knowledge about complex, changing systems.

A research laboratory brings together people who possess different fragments of an evolving body of knowledge. The formal description of an experiment might be maintained by one group, the software by another, and the practical knowledge required to interpret an unexpected result by someone who may leave the institution. An organizational chart does not necessarily tell a newcomer where to find the explanation of a particular technical decision.

This problem is especially difficult when information has several legitimate classifications. A document about the calibration of an instrument may belong to the history of an experiment, to the maintenance record of a device, and to the description of an analytical procedure. A hierarchy imposes a primary location. Links allow the same document to participate in different contexts without requiring that it be copied into each one.

The choice between hierarchy and links is not absolute. A well-designed hierarchy remains useful when a reader knows the category under which a document is likely to reside. Search can find material that nobody has linked explicitly. The contribution of hypertext was to make relationships between documents usable as navigational information, while allowing their authors to maintain those documents separately.

The difficulty was also institutional. Requiring every group to adopt a single information system would have made coordination simpler in some respects, but it would have transferred the problem to the authority responsible for designing and maintaining that system. Each local requirement would have become a potential request for central modification.

A distributed design made a different bargain. Independent groups could maintain their own material and agree on how to identify and retrieve it. The price was that no central authority could guarantee the quality, permanence or accessibility of every reference. This was not a defect discovered only after the Web grew. It follows from giving different publishers control over their own resources.

## From proposal to working system

In their [proposal of 12 November 1990](https://www.w3.org/History/19921103-hypertext/hypertext/WWW/Proposal.html), Berners-Lee and Robert Cailliau described a project that would work with existing information services and support different computers. The document is unusually valuable because it identifies ordinary engineering responsibilities: support for platforms, access to information that already existed, and the eventual contribution of new material by users.

CERN's historical account places the first working browser and server at the end of 1990. The software became available to colleagues and was announced more widely in 1991; the Stanford Linear Accelerator Center established an early American server that December. The original browser and editor ran on NeXT hardware. A simpler line-mode browser made the emerging system accessible on other machines. [CERN's short history](https://home.cern/science/computing/the-birth-of-the-web/short-history-web/) and [Berners-Lee's chronology](https://www.w3.org/People/Berners-Lee/History.html) record these stages.

These details matter because the creation of a technology is sometimes retrospectively confused with the conditions of its mass adoption. The Internet already provided a means of communication among networks. Electronic mail, file transfer and remote computer access were established services. Hypertext likewise had a history before the Web. The achievement was a particular combination of ideas and operational mechanisms that made references usable across independently administered systems.

An institution did not need to abandon its existing computing environment simply to make a document accessible. A reader on another system did not need the publisher's application merely to understand the basic structure of that document. This was a significant reduction in the coordination required between organizations.

The development of graphical browsers further changed the nature of participation. The National Center for Supercomputing Applications released an early Mosaic browser in 1993, as recorded in Berners-Lee's chronology. A reader's ability to access a system depends not only on whether its protocols can be implemented, but also on whether usable implementations are available for the equipment that people possess. The simplification of installation, navigation and presentation therefore deserves a place alongside the design of protocols in an account of adoption.

## What CERN actually released

A [message from Berners-Lee dated 7 May 1993](https://lists.w3.org/Archives/Public/www-talk/1993May/0047.html) announced the decision signed on 30 April. CERN's [account of the licensing history](https://home.cern/science/computing/the-birth-of-the-web/licensing-web/) specifies the three components: a line-mode client, a basic server and a shared code library. Both source and binary forms were covered by the release.

This was not a declaration that every future browser, server or website must be free of copyright. Nor did it remove the need to pay for computers, connections, software development or operational support. It concerned identified software over which CERN had rights. The ability to distinguish the legal scope of the release from its wider historical consequences is important.

There was a further decision the following year. In a [message of 15 November 1994](https://lists.w3.org/Archives/Public/www-talk/1994Nov/0168.html), François Flückiger announced that new versions would remain freely available but would retain CERN's copyright. He explained that the change was intended to protect the freedom of users and prevent appropriation of the distributed material. CERN's retrospective account describes the development of a licence suited to its institutional legal status.

The two decisions are complementary rather than contradictory. Removing restrictions from an initial implementation reduces the cost of experimentation. Retaining copyright while granting broad permissions provides a legal mechanism for specifying the conditions under which subsequent distributions can occur.

What a licence permits should not be confused with what an implementation makes possible. A permissively licensed library can still be difficult to port. A technically portable library may be constrained by its legal terms. Public specifications can make an independent implementation possible even when a particular vendor's source code is unavailable. Each of these arrangements has a different consequence for the people who wish to participate.

The importance of CERN's choice was that the organization did not reserve the ability to demand a separate agreement from each institution that adopted the released software. Its scientific mission gave it a reason to value wide dissemination. A commercial organization with different obligations might rationally have pursued a different arrangement. The historical lesson is not that every invention ought to be released under the same terms, but that the licensing of a foundational technology affects the institutions that can grow around it.

## The architecture of independence

The Web's durable structure can be understood by separating three responsibilities: identifying a resource, communicating with the system that provides it, and interpreting the representation received. The W3C's [Architecture of the World Wide Web](https://www.w3.org/TR/webarch/), published in December 2004, describes these responsibilities explicitly. It is a later account of the architecture, not a contemporaneous explanation of every decision made in 1990.

A resource is not identical to the bytes returned on a particular occasion. A page describing an experiment may change when a result is corrected. Its address can continue to identify the same subject even though its representation differs. Conversely, identical bytes can be served at several distinct addresses.

The [HTTP/1.0 specification, RFC 1945](https://www.rfc-editor.org/info/rfc1945/), published in 1996, documents the interaction between clients and servers as implemented at that stage of the Web's development. [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986), published in 2005, describes the generic syntax of resource identifiers. Neither document should be mistaken for the original invention of the corresponding technology. Their value is that they make the later, shared conventions available for inspection and implementation.

Consider a publisher who maintains an experimental report. A reader follows a reference from an independently administered catalog. The reader's software interprets the address, contacts the publisher and receives a representation. There is no architectural necessity for the catalog to store the report or for the publisher to know which catalog referred the reader.

| Responsibility | Institution responsible in this example |
| --- | --- |
| Assign and maintain the report's address | Publisher |
| Describe and link to the report | Catalog maintainer |
| Retrieve and interpret the report | Reader's software |
| Keep the shared interaction intelligible | Implementers and standards institutions |

The boundaries permit components to change independently, but only to the extent that the shared assumptions survive those changes. If the publisher moves the report without preserving its address or providing a redirect, the catalog's reference may fail. If the publisher replaces an ordinary representation with a format only one browser understands, access becomes dependent on that browser.

Freedom at one layer is therefore not sufficient. It needs to be preserved at the boundaries between layers. A standard can specify the interpretation of an address, but it cannot compel a publisher to maintain it forever.

## How compatibility changes the cost of participation

A simple analytical model helps clarify why the architecture mattered to unrelated institutions. Suppose five publishers and four software teams wish to exchange documents. Each publisher initially exposes its own incompatible interface, and each team wants its reader to support all five publishers.

Under a direct-integration model, twenty publisher-reader integrations are required. If a shared interface is adequate for all the documents, five publisher-side implementations and four reader-side implementations may instead suffice.

| Publishers | Reader implementations | Separate interfaces | Shared interface endpoints |
| ---: | ---: | ---: | ---: |
| 5 | 4 | 20 | 9 |
| 10 | 8 | 80 | 18 |
| 20 | 16 | 320 | 36 |

The arithmetic counts distinct integration relationships or endpoint implementations, not engineering hours. It deliberately excludes the development of the specification, shared infrastructure, testing, maintenance and differences in interface complexity. It also assumes that one common interface is sufficient. With only one reader, the direct model may even involve fewer counted relationships.

Under those assumptions, the direct model grows with the product of the two populations, while the common-interface model grows with their sum. Adding a publisher when sixteen readers exist would require sixteen new integrations in the first model and one additional publisher implementation in the second.

A central gateway could also reduce the number of integrations. That alternative deserves serious consideration: gateways can offer consistent authentication, auditing and transformations. But if every participant depends on a particular operator's gateway, the authority to change the shared interface or deny participation may become concentrated there. An open protocol need not preclude gateways; it permits participants to build alternatives.

The model belongs to the broader question studied by Michael Katz and Carl Shapiro in their 1985 paper [Network Externalities, Competition, and Compatibility](https://ideas.repec.org/a/aea/aecrev/v75y1985i3p424-40.html). The specific arithmetic here is independent of their formal analysis. It shows one technical channel through which compatibility can matter: an additional participant can expand the useful reach of implementations that already exist.

Compatibility can also benefit a dominant provider. If its products become the easiest way to participate in a common network, it may attract more users than competitors despite the absence of an exclusive interface. A shared standard does not determine which firm will offer the best service, who will fund development, or whether users will switch when an alternative becomes available.

## Why a common standard is not a finished institution

In 1994, Berners-Lee established the World Wide Web Consortium. The problem was changing from the development of a particular implementation to the coordination of many implementations. As the Web acquired new capabilities, the common expectations needed to evolve without making the existing information space inaccessible.

Standardization is itself a form of institutional work. Someone must resolve ambiguities, consider accessibility, review security implications and establish whether independent products can actually interoperate. A specification that describes several theoretically acceptable behaviours may fail to produce compatibility if different implementers choose different combinations of those behaviours.

The legal conditions for implementation also remain relevant. The [W3C Patent Policy](https://www.w3.org/Consortium/Patent/) records the consortium's adoption of its royalty-free approach in February 2004 and the subsequent revision of September 2020. Participants make defined commitments concerning patents essential to specifications under the policy. These commitments are not a blanket assurance that every technology used by a browser is free of all patent claims.

This is an important qualification to the idea that the Web belongs to everyone. Its architecture is not self-governing. The continued availability of compatible technologies depends on the work of standards bodies, implementers, infrastructure operators and publishers. Maintaining broad participation requires institutions whose procedures make it possible to question and revise technical decisions.

There is a tension here. A standard that attempts to accommodate every existing implementation can become difficult to implement. A standard that changes rapidly can impose repeated costs on smaller participants. An attractive new feature may solve a genuine problem for publishers while creating an unreasonable burden for independent reader implementations. Neither uniformity nor novelty is an adequate objective on its own.

A useful criterion is whether a change preserves an achievable path to participation for an organization that does not control the dominant implementations. This requires more than access to documentation. It requires enough clarity to implement the specification, practical means to test the result and a realistic opportunity to distribute the implementation to users.

## Compatibility with a future that does not yet exist

The distinction between a common interface and a common product becomes clearer in the history of image formats. On 1 October 1996, the W3C published version 1.0 of the [Portable Network Graphics specification](https://www.w3.org/TR/REC-png-961001). The accompanying [announcement of 7 October](https://www.w3.org/press-releases/1996/png/) emphasized the practical needs of publishers working across different computer platforms. The more interesting institutional decision, however, can be found inside the format itself.

A file format faces a problem that a specification written for a single application can avoid. Its authors must anticipate that files will outlive some of the software that produces them, and that new software will introduce features older applications do not recognize. A new capability that makes every existing reader obsolete imposes a cost even on people who have no need of that capability. On the other hand, an old application that silently disregards information essential to interpreting a file may present an incorrect result as though it were valid.

Sections 3.3 and 7 of the 1996 specification address this problem through properties encoded in chunk identifiers. The obligations differ according to whether the application is displaying the image or modifying the file. An unknown optional chunk can be ignored by a reader. A reader must signal that it cannot safely interpret an unknown critical chunk. An editor preserving ancillary information has an additional responsibility: it must distinguish optional information that can survive a change to critical chunks from information that might thereby become invalid.

The following comparison applies those rules to an otherwise valid hypothetical image. The optional chunks are unrecognized by the application; the editor is assumed to preserve information wherever the specification permits it, and to respect the applicable ordering rules.

| Information encountered | Reader displaying the image | Editor changing critical chunks |
| --- | --- | --- |
| Unknown critical chunk | Signal inability to interpret safely | Refuse to edit |
| Unknown ancillary chunk marked safe to copy | May ignore | May preserve |
| Unknown ancillary chunk marked unsafe to copy | May ignore | Must omit that chunk from the modified output |

This distinction is more useful than a general promise of backward compatibility. An image may remain readable while its subsequent modification ceases to preserve all of the original information. Equally, an application may be unable to edit a file responsibly despite being able to copy its bytes. These are different degrees of participation, and the specification makes their boundaries explicit. The table is a reading of the normative rules, not a test of any particular image library.

Michael Katz and Carl Shapiro's later paper, [Systems Competition and Network Effects](https://doi.org/10.1257/jep.8.2.93) (1994, pp. 94, 109–110), provides a useful economic counterpart. They examine interoperability between rival products as well as continuity across generations, acknowledging that common standards and translation mechanisms have different drawbacks. An adapter can introduce imperfections; a uniform standard can constrain useful differentiation. Compatibility may also change the basis on which firms compete, without necessarily increasing competition in every market.

The PNG example illustrates an alternative to making every innovation either mandatory or proprietary. A developer can introduce optional information without demanding that every reader immediately understand it. But the freedom to extend a system is constrained by the obligation not to misrepresent what another implementation can interpret. That obligation is especially important for institutions that preserve scientific observations, public documents or cultural collections long after the original software disappears.

In such environments, the freedom to write an alternative implementation is inseparable from the freedom to decline a feature safely. A standard which specifies only successful interactions leaves precisely this question unanswered. It may allow a new participant to join today without establishing whether that participant can continue to participate when the system changes tomorrow.

## Where competition moves

An open protocol does not prevent concentration in adjacent markets. A user may be technically capable of reaching millions of independent publishers and nevertheless find almost all of those publishers through one discovery service. A website may use standard interfaces and still depend on a particular hosting service, identity provider or advertising arrangement.

There is no contradiction in this. Network effects, reputation, economies of scale and distribution operate at different layers of a technological system. Removing an exclusive right to implement a protocol does not remove every advantage available to a large organization.

It is equally mistaken to conclude that openness is irrelevant because concentration can recur. The practical consequences of replacing a browser, a discovery service and a publisher are different when documents possess independent addresses and their representations can be interpreted by alternative software. A reader can sometimes bypass an intermediary without obtaining a new copy of all the material it indexes.

That possibility has value even if most readers never exercise it. It can give publishers and users alternatives when an intermediary changes its terms. The strength of those alternatives depends on their practical accessibility, not merely on the existence of a specification.

For an example, consider two otherwise similar catalogs. The first assigns links that refer only to records inside its own service. The second indexes references maintained by independent publishers. If both catalogs cease operation, the consequences differ. In the second case the original publications may remain accessible and another catalog may reconstruct part of the index. In the first case, the identifiers may no longer resolve at all, even if the original authors have retained their documents.

An open system can still lose information through broken links, neglected servers and inaccessible formats. Long-term access is a responsibility that does not disappear when the architecture is decentralized. The advantage is that preservation need not be entrusted exclusively to the institution that originally assembled the catalog.

## The distinction that matters for artificial intelligence

The contemporary relevance of this history is not that an artificial intelligence model resembles a Web server. Training a model, maintaining a distributed document collection and implementing a communication protocol involve different technical and economic conditions. A model may require specialized equipment or substantial training resources. The ability to implement an interface does not confer the ability to reproduce the model behind it.

Yet the Web offers a useful way to ask which dependencies are necessary. An application that delegates document processing to an assistant must communicate the intended action, the relevant data and the expected result. If these concepts are inseparable from a particular provider's private representation, changing providers may require changing the application as well.

A shared interface can reduce that dependency, but it does not establish that different assistants behave identically. Two implementations may accept the same request and produce different interpretations, take different amounts of time or fail in different ways. A provider-neutral contract should therefore describe not only the format of a successful response but also error conditions, authorization, side effects and the means by which important results can be independently assessed.

The difference between interface compatibility and semantic substitutability is especially pronounced in systems that act on behalf of people. A browser displaying a report can be assessed against a defined document representation. An assistant asked to summarize or modify the report may produce a plausible answer without preserving its meaning. Interchangeable access is useful, but the verification of the resulting work remains a separate responsibility.

Similarly, possession of a model is not equivalent to control over the entire system that uses it. The application may still rely on remote identity services or a proprietary format for storing its history. A locally available runtime may make computation independent of a particular provider without making the user's previous work portable. The practical unit of independence is the workflow that a person needs to continue.

The relevant historical question is where an institution should make independent participation possible. It may decide to keep its implementation proprietary and publish a stable interaction contract. It may distribute an implementation freely while competing through support and operation. It may retain control of sensitive material while ensuring that authorized users can retrieve their own information in usable formats. These decisions are not identical, and they do not require one uniform licensing answer.

## An invention and a decision

CERN's release deserves remembrance not because it solved every subsequent problem of the Web, but because it addressed one particular obstacle when the range of possible applications was still uncertain. The institution had created software for a scientific purpose. It had little reason to require that every future participant in an information network become its licensee.

The enduring consequence was to separate the use of the system from the permission of its original creator. That separation did not abolish ownership: publishers continued to own content, developers continued to write software under different terms and institutions continued to operate infrastructure. What it changed was the relationship between those activities. Their ability to interoperate no longer depended on a single institution supplying every part.

The Web is thus not a completed solution to the question of technological autonomy. It is evidence that the way a technology is made available can determine who is capable of extending it. The difficult work begins when a promising invention becomes an infrastructure upon which people who had no role in its creation must be able to rely.

## Sources and further reading

- Tim Berners-Lee, [Information Management: A Proposal](https://www.w3.org/History/1989/proposal.html), March 1989 (redistributed May 1990).
- Tim Berners-Lee and Robert Cailliau, [WorldWideWeb: Proposal for a HyperText Project](https://www.w3.org/History/19921103-hypertext/hypertext/WWW/Proposal.html), 12 November 1990.
- Tim Berners-Lee, [A Little History of the World Wide Web](https://www.w3.org/People/Berners-Lee/History.html).
- CERN, [The birth of the Web](https://home.cern/science/computing/the-birth-of-the-web/) and [A short history of the Web](https://home.cern/science/computing/the-birth-of-the-web/short-history-web/).
- CERN, [Licensing the Web](https://home.cern/science/computing/the-birth-of-the-web/licensing-web/); contemporary announcements of [7 May 1993](https://lists.w3.org/Archives/Public/www-talk/1993May/0047.html) and [15 November 1994](https://lists.w3.org/Archives/Public/www-talk/1994Nov/0168.html).
- IETF, [RFC 1945: HTTP/1.0](https://www.rfc-editor.org/info/rfc1945/), May 1996; [RFC 3986: URI Generic Syntax](https://www.rfc-editor.org/rfc/rfc3986), January 2005.
- W3C, [Architecture of the World Wide Web, Volume One](https://www.w3.org/TR/webarch/), December 2004; [Patent Policy history](https://www.w3.org/Consortium/Patent/).
- W3C, [PNG (Portable Network Graphics) Specification, version 1.0](https://www.w3.org/TR/REC-png-961001), 1 October 1996, §§3.3, 7; [announcement](https://www.w3.org/press-releases/1996/png/), 7 October 1996.
- Michael L. Katz and Carl Shapiro, [Systems Competition and Network Effects](https://doi.org/10.1257/jep.8.2.93), Journal of Economic Perspectives 8(2), 1994, pp. 93–115; [author-hosted published text](https://faculty.haas.berkeley.edu/shapiro/systems.pdf), particularly pp. 94, 109–110.
- Michael L. Katz and Carl Shapiro, [Network Externalities, Competition, and Compatibility](https://ideas.repec.org/a/aea/aecrev/v75y1985i3p424-40.html), American Economic Review 75(3), 1985, pp. 424–440 (bibliographic record).
