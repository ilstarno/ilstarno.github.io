---
layout: post
title: "When genius becomes a single point of failure: Jensen Huang and the NVIDIA dilemma"
description: "An opinion on founder dependence, corporate accountability and the concentration of strategic computing infrastructure."
category: personal
topic: "Technology and society"
archive_order: 78
---

*Opinion. The analysis considers information publicly available through 2 December 2026. Published 8 December 2026.*

There is an uncomfortable contrast between the architecture of an advanced computing system and the architecture of the institutions that supply it. In the former, engineers devote considerable attention to dependencies: what happens when a component fails, whether a service can continue under degraded conditions, and how authority to modify the system is distributed. In the latter, dependence on an exceptional individual is often regarded as evidence of strength. The more successful the individual, the less comfortable the institution becomes with imagining his absence.

The recent leadership crisis at NVIDIA makes that contrast particularly interesting. It would be easy to write about the personality of Jensen Huang, to celebrate the founder or condemn him, and to leave the reader with a familiar morality tale about power. I am more interested in the institutional problem that would remain even if every allegation concerning him were ultimately disproved. What kind of organization should a company become when its decisions affect the technological choices available to universities, governments, industrial firms and millions of software developers?

NVIDIA's importance is not merely a consequence of the performance of its processors. It is the accumulated result of hardware design, programming interfaces, numerical libraries, developer education, distribution, manufacturing relationships and years of investment by other people in software built around that ecosystem. Its founder deserves substantial recognition for that achievement. The question is whether the institutions surrounding such an achievement have matured at the same rate as the technology itself.

## Eleven days and two different institutional decisions

On 12 November, NVIDIA [announced a leadership transition](https://nvidianews.nvidia.com/news/nvidia-announces-ceo-transition). Colette Kress was appointed interim chief executive while retaining her responsibilities as chief financial officer, and Harvey Jones became board chair. The associated [regulatory filing](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm) records that the board had accepted Huang's resignation on 11 November. The distinction between the decision and its public announcement is worth preserving.

On 23 November, NVIDIA [announced his reinstatement](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm) as chief executive, president and director. The corresponding [Form 8-K, item 5.02](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm) dates the board's decision to 22 November, one day before the public announcement. It stated that it had received input from senior levels of government and expressed confidence that his return did not constitute a national security risk. It also said the independent directors' investigation would continue, announced a separate committee concerned with national security and export controls, and described plans to appoint a compliance officer.

These statements establish what the board decided and what the company communicated. They do not independently settle the underlying questions. Nor does the existence of an investigation establish that an individual has committed an offence. As of the cutoff of this essay, I do not have a completed independent investigation on which to base such a conclusion.

The distinction is central to any serious discussion of the affair. Reinstating an executive is a decision about who should exercise authority under particular circumstances. Establishing the facts of a contested matter is a different undertaking. The first can occur while the second remains unfinished, but the organization must then demonstrate that the person whose position is under consideration cannot determine the outcome of the inquiry.

A board might reasonably conclude that continuity of leadership is beneficial during a period of uncertainty. It might also reasonably decide that the credibility of an investigation requires a temporary separation of executive authority from the issues being investigated. Neither position can be evaluated by considering the founder's reputation alone. The conditions under which the decision was reached, the scope of delegated authority and the availability of independent evidence matter more.

## The founder's contribution is not a transferable guarantee

A founder occupies an unusual position within a successful enterprise. Many of the decisions for which he receives credit were made when nobody knew whether the enterprise would survive. Established businesses benefit from customers, procedures and accumulated capital; a young company frequently has none of these advantages. The founder must persuade other people to participate in an undertaking whose success cannot yet be demonstrated.

That kind of leadership has real economic value. It may enable a company to invest patiently in technologies that appear commercially unpromising to competitors. It may protect a technically coherent strategy against quarterly fluctuations in enthusiasm. It may help recruit people who would otherwise regard the undertaking as too uncertain.

But the quality of an earlier decision is not evidence that every subsequent decision will be equally good. The environments differ. A founder leading a small engineering enterprise confronts a different class of problems from the executive of a multinational supplier whose customers and commercial relationships fall under conflicting jurisdictions.

We should therefore resist both the assumption that founders are uniquely qualified to solve every institutional problem and the opposite assumption that they become dispensable once a company reaches a certain size. Technical judgment, organizational memory and relationships can remain unusually valuable. The relevant question is which decisions benefit from that judgment and which must be subject to processes that do not depend on it.

Consider the difference between choosing the direction of an accelerator architecture and determining whether a particular commercial relationship meets legal requirements. Both require knowledge of technology. The latter also requires reliable information about ownership, destination, authorization and end use, and may involve obligations that conflict with immediate commercial incentives. Its correctness cannot be established by the confidence of the person who advocates it.

This is why the idea of an indispensable executive troubles me. Indispensability is sometimes a flattering description of a person's accomplishments. As an operational property, however, it describes an institution that has failed to develop substitutes for essential functions.

## What a single point of failure actually means

The engineering analogy should be used carefully. A person is not a server, and an organization is not a deterministic program. Human judgment, trust and institutional culture cannot be duplicated by copying a machine image. Nevertheless, the language of reliability helps distinguish several problems that are too often merged.

The first is availability. Can the organization continue to make necessary decisions if its principal executive is unavailable? The second is integrity. Can it reach correct decisions when a powerful person has incomplete information or competing interests? The third is recoverability. If a decision proves mistaken, can the organization identify the error, reverse what can be reversed and learn from it without depending on the consent of the person who made it?

An interim chief executive addresses part of the first problem. Independent review, documented controls and protected channels for reporting concerns address aspects of the second and third. None is sufficient on its own.

In a distributed system, two services do not constitute independent redundancy if they both depend on the same unavailable component. Similarly, appointing several committees does not necessarily distribute authority if they obtain all relevant evidence from the same executive chain, cannot commission independent investigation or lack the practical ability to enforce their decisions.

The comparison suggests a useful way to evaluate governance arrangements:

| Institutional function | Evidence of resilience |
| --- | --- |
| Executive succession | Important decisions and customer commitments can continue under an authorized successor. |
| Compliance review | Qualified reviewers can obtain evidence and interrupt a transaction without seeking permission from its commercial sponsor. |
| Investigation | Investigators have independent access to records and a protected route for reporting findings. |
| Technical strategy | Architectural decisions are supported by engineering knowledge distributed across teams. |
| Correction | Errors can be documented and remedied without treating correction as a challenge to personal authority. |

These are proposed criteria, not a finding that NVIDIA fails or satisfies each one. The board's November announcements provide some evidence of changes to its formal structure; their effectiveness will depend on how they operate in practice.

A mature organization should be able to explain why a decision is correct without asking the public to accept that its decision-maker is exceptional.

## Privacy is not the opposite of accountability

The controversy has attracted attention to personal circumstances. That is understandable, but it is not a particularly good foundation for institutional analysis.

A chief executive is entitled to a private life. Commercial success does not make every personal relationship a matter of public ownership. Publishing intimate details merely because they attract attention neither improves corporate governance nor clarifies the technological interests at stake.

There is, nevertheless, a legitimate distinction between privacy and a possible conflict of interest. When personal circumstances intersect with responsibility for sensitive commercial relationships, access to information or regulated technology, an institution may need to establish whether its procedures operated independently of those circumstances. That is a question of evidence, not moral fascination.

The board's reinstatement announcement referred to reporting about a possible foreign intelligence effort and confirmed that its investigation remained active. I treat that statement as a description of the matter being investigated, not a conclusion about the truth of the allegations.

A sound institutional response would define the relevant questions narrowly: whether protected information was exposed, whether decisions were properly authorized, whether relevant interests were disclosed to appropriate reviewers, and whether controls were effective. A report can address those matters without turning an individual's private life into a public spectacle.

The same restraint should apply to political discussion. The nationality of a person involved in a commercial relationship is not evidence of wrongdoing. Governments have legitimate security responsibilities, but those responsibilities become harder to discharge when public debate replaces specific evidence about conduct with assumptions about identity.

## CUDA and the economics of accumulated dependence

The governance question would matter less to the wider world if NVIDIA were simply one interchangeable supplier among many. The reason its leadership attracts such attention is that the company's influence extends beyond the sale of physical devices.

CUDA is an especially instructive example. A programming platform acquires value when developers learn its abstractions, libraries implement important algorithms, debuggers understand its execution model and organizations build operational procedures around it. A developer who has spent years optimizing numerical kernels has made an investment that cannot necessarily be transferred intact to another platform.

NVIDIA's [CUDA programming documentation](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html) illustrates the breadth of the programming model, from execution and memory organization to synchronization and device capabilities. The existence of alternative processors does not automatically remove dependence on that model.

The resulting economic advantage is not inherently illegitimate. A well-designed ecosystem reduces friction for its users. Its libraries and tools embody genuine engineering work. A company that anticipates the needs of developers should benefit from doing so.

The difficulty emerges when accumulated investment makes a buyer's apparent freedom of choice substantially greater than its practical freedom. A research group may be able to purchase a different accelerator but unable to reproduce the numerical behavior, supported operators or performance characteristics of its existing workloads within the time available.

This is not a binary condition. Some applications can move through portable framework operations with relatively little effort. Others rely on specialized kernels, collective communication libraries, custom extensions or hardware-specific assumptions. Portability is a property of a workload and its operational environment, not simply a feature listed on a processor's specification sheet.

It is also possible to replace one dependency with another. A compiler that targets several devices may be controlled by a single organization. A standardized interface can hide incompatible implementation details. A cloud provider may offer several types of accelerator while retaining control over the surrounding deployment and data services.

The appropriate response is not to reject CUDA, which has substantial practical value. It is to develop a credible understanding of the cost of moving away from it where continuity matters.

## Two competing theories of technology exports

The broader argument for retaining Chinese customers within an American technology ecosystem is important even independently of the immediate governance controversy. One theory holds that selling American computing technology abroad keeps foreign developers within an American-led ecosystem, sustains investment in domestic technological development and makes competing platforms less attractive. Another holds that access to advanced computing resources can accelerate strategically sensitive capabilities and that the short-term commercial benefits of sales may conflict with national security objectives.

Both theories identify real mechanisms. Neither follows automatically from the fact that a particular processor is exported.

The first depends partly on the ability of an ecosystem to retain users and commercial relationships over time. If foreign customers learn its programming model, purchase complementary products and organize infrastructure around it, the supplier may retain influence beyond an individual transaction. Restricting access can create incentives to invest in substitutes, including substitutes whose initial technical quality would otherwise be commercially uncompetitive.

The second depends on the capabilities the recipient obtains from the transaction and the consequences of their use. Training infrastructure, scientific computing and industrial design can have civilian benefits while also supporting military or intelligence applications. An export decision cannot always be evaluated solely by examining the immediate customer's commercial description.

The disagreement is consequently about time, substitution and risk. Does denying access delay the development of a capability, or merely change the supplier through which it is obtained? Does allowing access preserve meaningful influence, or accelerate the recipient's ability to escape the dependency? How much uncertainty is acceptable when the potential consequences are strategically significant?

There is no universal answer. Different types of hardware, workloads and customers warrant different assessments. A restriction that is effective for a scarce manufacturing input may be much less effective for an easily substitutable computing service.

[Reuters reporting from 1 December](https://www.investing.com/news/stock-market-news/explainernvidia-faces-new-congressional-push-to-curb-chinas-access-to-ai-chips-5060215) describes renewed congressional interest in restrictions on access to advanced processors. The [Congressional Research Service report R48642, updated 2 December](https://www.everycrsreport.com/files/2026-12-02_R48642_4669e0b3dfc3d3e41628409ea90b59e7fd8138e3.html), considers the policy choices and third-country computing centres separately. Proposals should be distinguished from enacted obligations.

A further distinction concerns the time horizon of the policy. A temporary delay in access can matter even if a competitor eventually develops an alternative; a permanent restriction is not necessary for a policy to have a strategic effect. Conversely, an incumbent can retain software compatibility while gradually losing control over the physical infrastructure executing that software. The economic objective and the security objective therefore require different evidence. The first might be assessed through the durability of developer investment and complementary services; the second requires an assessment of the actual capabilities that become available to the recipient. Neither is adequately measured by the number of chips sold alone.

The institutional question follows from this difference. A manufacturer has considerable expertise about its products and their commercial alternatives, but it should not be the sole authority deciding how much national security risk is acceptable. A government has a responsibility to evaluate that risk, but its policies can be ineffective when they misunderstand technical substitutability. The respective expertise should inform the decision without collapsing the distinction between commercial advocacy and public authority.

## The boundary of the data centre

Traditional export controls are often imagined as controls over a physical object moving from one country to another. Cloud computing complicates that picture. A processor may remain in an authorized location while providing computing services to a customer elsewhere.

From a technical perspective, the location of a device, the identity of its owner and the identity of a person authorized to submit a workload are distinct properties. A physical location can sometimes be established with technical evidence. Establishing the identity of the ultimate beneficiary of a commercial service is more complicated.

That distinction creates a governance problem for suppliers, cloud operators and regulators. Hardware vendors may have better visibility into their immediate purchasers than into every downstream user. Cloud operators may understand their contractual customers without knowing all the circumstances in which those customers act on behalf of others. Governments may have access to information that neither commercial party possesses.

It would therefore be a mistake to imagine that any single technical control can resolve the entire issue. Device identification, contractual obligations, customer verification, audit evidence and enforcement mechanisms address different aspects of the problem. They can complement one another, but none establishes all the facts necessary to assess a complex chain of commercial relationships.

There are trade-offs here. Demanding excessive surveillance of legitimate workloads could create serious confidentiality risks and discourage the adoption of a supplier's technology. Requiring information that cannot realistically be obtained could produce nominal compliance without operational assurance. Conversely, accepting a narrow view of responsibility at each link in a supply chain may leave nobody able to evaluate the chain as a whole.

The purpose of oversight should be to allocate responsibility in a manner that is technically feasible, legally intelligible and proportionate to the risk. It should not be to transform every engineer into an investigator or every commercial interaction into an intelligence operation.

## A European question, not just an American one

For European organizations, the situation has a familiar dimension. An institution may have legal authority over its own research or public services while relying on technologies whose development and distribution are influenced by decisions made elsewhere.

This is not an argument for European technological isolation. A continent that attempted to reproduce every component of the computing stack domestically would devote enormous effort to replacing useful specialization. It would also expose itself to domestic concentrations of power.

The more useful objective is to preserve credible alternatives. Public research institutions can document the portability of their workloads. Procurement processes can consider the availability of substitute hardware and software alongside immediate price and performance. Universities can teach transferable architectural principles rather than treating familiarity with a particular proprietary framework as the whole of computing expertise.

The distinction resembles the argument developed in [Sovereignty and interdependence](/blog/sovereignty-and-interdependence/): a country need not manufacture every dependency to retain meaningful freedom of action, but it must understand which dependencies can be replaced, on what timescale and at what cost.

Suppose a European research institution develops a model using a particular accelerator. The relevant portability question is not whether the source code compiles elsewhere. It is whether the institution can obtain equivalent scientific results within its available computing resources, preserve the provenance of those results, maintain reproducibility and continue operating if access to the original environment changes.

A credible procurement policy would examine these requirements before the interruption occurs. It might distinguish between experimental workloads that can tolerate a delayed migration and essential services whose interruption would have serious consequences. The amount of redundancy appropriate to one should not automatically be imposed on the other.

European institutions should also avoid confusing a European billing address with European control over infrastructure. The location of a server is relevant, but so are the legal obligations of its operator, the availability of replacement components, the ability to maintain software and the authority to make changes to the service.

Technological sovereignty is best understood as a capacity to exercise choices under changing circumstances. The origin of a supplier is one element of that capacity, not its definition.

## What accountability should look like after reinstatement

The most consequential part of NVIDIA's November announcement may ultimately be neither the resignation nor the return. It may be the changes to the allocation of responsibility surrounding export controls and independent review.

The appointment of a board chair distinct from the chief executive is a meaningful formal distinction. A separately constituted national security and export-control committee could provide additional oversight. A compliance officer with an appropriate reporting relationship could help ensure that concerns are not subordinated to ordinary commercial priorities.

The important word in each case is could.

An organization can establish a committee without granting it adequate access to information. It can appoint a compliance officer without giving that person sufficient resources or protection from commercial pressure. It can develop a succession plan whose assumptions have never been tested.

Evidence of effectiveness would include clear decision rights, independent access to records, documented handling of exceptions and a process for evaluating whether corrective measures actually work. Some of that evidence will necessarily remain confidential. Confidentiality should protect legitimate interests, not eliminate the possibility of appropriate independent scrutiny.

I would also be cautious about expecting a board to publish the details of every disputed transaction. Full public disclosure is not the only means of accountability. Auditors, authorized regulators and independent directors can have different access rights, and an institution may legitimately restrict information that would expose customers or protected technology.

What matters is that the appropriate parties can review the relevant evidence and reach conclusions independently. Accountability is not the same as universal visibility.

The ultimate test of a new governance arrangement will arise when there is a real disagreement between a commercially attractive decision and the conclusions of an independent control function. If those conclusions can be enforced, the structure has substance. If they can be overridden informally whenever they inconvenience a sufficiently powerful individual, the structure remains vulnerable.

## The institution beyond the individual

It would be a loss to the discussion if the present controversy caused people to forget what NVIDIA actually accomplished. Its success reflects patient investment in accelerated computing, the creation of a substantial software ecosystem and the work of many engineers who transformed an initially specialized technology into infrastructure for diverse fields.

That achievement is also the strongest argument for institutional resilience. There is too much accumulated knowledge, too much investment by other organizations and too much legitimate public interest in the continuity of computing infrastructure for its governance to depend excessively on any single personality.

The purpose of succession planning is not to diminish a founder. The purpose of an independent investigation is not to predetermine his guilt. The purpose of competitive alternatives is not to punish a successful supplier. All three seek to preserve the ability of an institution or ecosystem to make sound decisions when circumstances change.

There is a tempting simplicity in narratives that attribute the development of technology to a handful of exceptional people. They make history easier to remember and companies easier to describe. But the maturity of a technological civilization lies partly in its ability to turn exceptional individual achievements into durable collective capabilities.

The best outcome for NVIDIA would not necessarily be the immediate departure of Jensen Huang, nor would it necessarily be his indefinite continuation as chief executive. It would be an organization capable of making either decision on its merits, confident that the underlying engineering enterprise can endure.

The greatest evidence of a founder's success may eventually be that the institution he helped create no longer requires his indispensability.

## Sources and further reading

- NVIDIA, [CEO transition announcement, 12 November 2026](https://nvidianews.nvidia.com/news/nvidia-announces-ceo-transition).
- NVIDIA, [Form 8-K concerning the leadership transition](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm).
- NVIDIA, [board reinstatement announcement, 23 November 2026, filed with the SEC](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm).
- NVIDIA, [Form 8-K concerning the reinstatement decision of 22 November 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm).
- Reuters, [congressional proposals concerning advanced AI chip exports, 1 December 2026](https://www.investing.com/news/stock-market-news/explainernvidia-faces-new-congressional-push-to-curb-chinas-access-to-ai-chips-5060215), syndicated by Investing.com.
- Congressional Research Service, [U.S. Export Controls and China: Advanced Semiconductors, R48642, 2 December 2026](https://www.everycrsreport.com/files/2026-12-02_R48642_4669e0b3dfc3d3e41628409ea90b59e7fd8138e3.html), archived HTML edition; summary and Issues for Congress.
- NVIDIA, [CUDA Programming Guide, §1.2](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html), living technical documentation used for architectural context.
- Related essay: [Europe and the cost of fragmentation](/blog/europe-and-the-cost-of-fragmentation/).
