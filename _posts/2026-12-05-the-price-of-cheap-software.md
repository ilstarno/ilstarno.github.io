---
layout: post
title: "The price of cheap software"
description: "The difference between purchase price and the cost of keeping a system useful."
category: personal
topic: "Economics"
archive_order: 44
---

The price of a software product is visible before it is installed. The price of using it emerges much later, through the work it transfers to other people, the decisions it makes possible and the difficulties encountered when circumstances change. These are not necessarily defects in the product. A simple application may be entirely adequate for the operation it was designed to serve. Trouble begins when a buyer compares a narrow contractual obligation with a much wider operational responsibility.

Consider an organization acquiring a system to handle applications for a service. The supplier demonstrates the creation of an application, its approval and the production of a confirmation. Each works. During normal operation, however, some applications will arrive with contradictory information, some decisions will need to be reversed and some records will need to be reconciled with another system. A person who can approve an application may not be authorized to correct a historical decision. A customer may need an explanation of the result months after the rules have changed.

If the software leaves those problems to administrators, the product still performs the functions demonstrated. But a portion of the service is now implemented in telephone calls, spreadsheets and individual memory. The organization has acquired less automation than it thought. The distinction matters because the remaining work may be invisible to the people deciding whether to renew the contract.

## The boundary of the calculation

A procurement comparison should begin with the service that must exist, rather than the list of features supplied. The unit might be a completed application, an accurately reconciled statement or a feasible schedule delivered before a decision deadline. In each case there must be a definition of satisfactory completion. Counting incomplete transactions as successful can make a system appear efficient simply because the difficult part of the job has moved somewhere else.

The [US Government Accountability Office's 2020 cost estimating guide](https://www.gao.gov/assets/gao-20-195g.pdf), particularly chapters 4 and 11, provides an institutional example of why the scope and assumptions of an estimate matter. Its discussion covers the resources required throughout a programme's life and the need to test whether a conclusion changes when its premises change. A small software acquisition does not need to reproduce the procedures of a government capital programme. It does need to distinguish the system being purchased from the service being financed.

That distinction changes what belongs in the calculation. Initial implementation includes data cleaning, integration, configuration, accessibility and the training of people responsible for exceptions. Routine operation includes infrastructure, support, reconciliation and security maintenance. Change includes new rules, interfaces and versions of external dependencies. Retirement involves preserving evidence, exporting data and establishing that the replacement can actually perform the required work.

Some of these activities will be necessary under every alternative. Their inclusion in an overall budget is appropriate, but they should not determine a comparison if they are genuinely identical. Conversely, a requirement performed by an existing team is not costless merely because there is no new invoice. That team could have been working on another responsibility.

The boundary must also be symmetrical. A commercial subscription may include monitoring and maintenance that an internal implementation would need to provide separately. An internal system may include access to a business rule that a commercial configuration cannot express without additional integration. Neither alternative deserves credit for a benefit that depends on an unstaffed responsibility elsewhere.

## Capacity is not a saving by itself

A concrete example helps separate operating effort from price. Suppose two alternatives perform the same correctly specified service. The following figures are hypothetical staff-hours, not observed workloads or supplier quotations.

| Activity | Alternative A | Alternative B |
| --- | ---: | ---: |
| Initial implementation | 120 | 300 |
| Monthly reconciliation | 28 | 8 |
| Monthly administration | 12 | 12 |
| Total effort over six months | 360 | 420 |
| Total effort over twelve months | 600 | 540 |
| Total effort over twenty-four months | 1080 | 780 |

Alternative B consumes more capacity initially but requires twenty fewer staff-hours per month thereafter. Under these assumptions it catches up after nine months. This is a break-even point in staff effort, not a financial break-even point. Licensing, hardware and financing remain separate considerations.

The result changes if reconciliation becomes less frequent. If the difference is only ten hours per month, the initial difference takes eighteen months to recover. If the organization needs the system for six months, even the original estimate favors A on this dimension. If it cannot allocate the initial implementation team, B might be infeasible regardless of its eventual advantage.

The figures also reveal a subtle problem with promises of productivity. The twenty hours recovered in a month might occur in five-minute intervals across dozens of people. Unless work can be reorganized, those intervals do not necessarily create capacity for a new project. Even a consolidated block of time does not produce a reduction in expenditure if the staffing commitment remains unchanged. It may still be valuable: fewer interruptions, earlier decisions, improved service and less overtime are legitimate objectives. But these are different outcomes and should be evaluated separately.

There is a further asymmetry. A process can be fast on an ordinary case while becoming intolerably slow on the exceptions that matter most. A workflow requiring a supervisor for every exceptional request may be efficient on paper yet fail when the supervisor is unavailable. The relevant question is not only how much time is consumed but when it is required and by whom. Staff-hours do not measure elapsed waiting time, and hours supplied by people with different authority and skills are not freely interchangeable.

An evaluation should retain some of the structure of the process. It should know which activities can proceed independently, which require authorization and which must finish before a customer receives a decision. Otherwise an estimate risks placing an arithmetic average over an institutional bottleneck.

## Changes that were not in the demonstration

Software is unusual among durable assets because its usefulness depends heavily on a changing environment. It can continue to execute precisely the instructions it executed when it was installed and still cease to satisfy the organization using it. A changed legal requirement, a discontinued authentication protocol or a different definition of an eligible applicant may be enough.

Meir Lehman's [1980 paper on software evolution](https://ieeexplore.ieee.org/abstract/document/1456074/) examines the continuing pressure to change programs embedded in real environments. David Parnas's [1994 discussion of software aging](https://doi.org/10.1109/ICSE.1994.296790) distinguishes deterioration caused by neglecting changing needs from deterioration introduced through modifications themselves. Neither argument requires assuming that every program must expand indefinitely. They explain why the suitability of an initial release is insufficient evidence of its future suitability.

An acquisition test should contain a change of requirements that was not part of the prepared presentation. For example, an organization might introduce a rule requiring a second approval for one category of application, with the old rule remaining applicable to historical decisions. A competent implementation needs to distinguish the current rule from the rule that produced an earlier result. The test is not finished when a new form appears on the screen.

The participants should examine whether an administrator can express the change, whether an external developer is needed, how pending applications are treated, what evidence is retained and whether the new configuration can be tested before it affects users. The most impressive configuration interface is of limited value if every meaningful change must wait for a central team.

The opposite problem is unrestricted customization. Giving every department the ability to modify shared business rules may reduce dependence on a vendor while introducing dependence on undocumented local behavior. Configuration deserves the same care as code when it controls consequential decisions. Changes should have ownership, review, versioning and a way to reverse them. A system that enforces these disciplines may appear slower to configure while being easier to operate reliably.

## The economics of the supplier relationship

The decision between building and buying belongs to a larger economic question about how activities are coordinated. In his [2009 Nobel lecture](https://www.nobelprize.org/prizes/economic-sciences/2009/williamson/lecture/), Oliver Williamson describes the research programme on transaction costs that grew from Ronald Coase's question about the boundaries of firms. The comparison is not limited to the immediate price of a transaction; the institutional arrangement through which it is conducted matters.

Software acquisitions often create investments specific to a particular relationship. An integration written around proprietary identifiers, a document archive dependent on a particular rendering engine or a team trained in a supplier's specialized workflow language may be valuable inside that relationship and less useful outside it. This is not evidence that a supplier intends to exploit a customer. It is a structural explanation of why the alternatives available at renewal can differ substantially from those available at initial acquisition.

There are good reasons to accept such dependence. A mature managed service may deliver capabilities that would be difficult to reproduce, including specialist operational knowledge and a well-maintained platform. Avoiding all supplier-specific features can impose continuous complexity on an organization to protect against a transition that may never be required. The [UK government guidance on technical lock-in](https://www.gov.uk/guidance/managing-technical-lock-in-in-the-cloud) recognizes this trade-off.

The appropriate concern is whether the dependence is understood and proportionate to the benefit. A highly specialized internal component can present the same problem if it is understood by only one engineer. Replacing a vendor contract with an informal dependency on an individual does not automatically create autonomy.

The strongest architecture often divides the problem. An organization can purchase infrastructure, identity services or a standard accounting capability while maintaining control of the information model, decision rules and integration boundaries specific to its operation. The boundary need not be permanent, but it should be explicit enough that a future change can be considered independently rather than requiring replacement of everything at once.

## The cost of changing different things

In section 6.1 of [*Software Aging* (1994), pp. 281–282](https://www.cs.kent.edu/~jmaletic/cs63902/Papers/Parnas94.pdf), Parnas makes a more demanding argument than the familiar recommendation to keep a program modular. The design should reflect the kinds of change that are expected during its useful life. A division into successive processing stages may be a poor division for maintenance if the same decision is embedded in every stage. A rule governing eligibility, for instance, may affect input validation, routing, approval and notification even though those activities are performed at different times.

This suggests a different way to assess the additional effort involved in separating decisions from the rest of an application. Imagine two implementations of the same service. In A, eligibility decisions are embedded in a workflow supplied by a provider whose interface is easy to replace. In B, eligibility is expressed independently of that workflow, but the connection to the provider is more elaborate. Assume that B requires 36 additional staff-hours at installation and that the two implementations have otherwise identical routine operating effort.

| Change during service life | A: embedded policy | B: separate policy |
| --- | ---: | ---: |
| One change to eligibility policy | 18 hours | 6 hours |
| One change of provider interface | 12 hours | 30 hours |

These are assumptions for a comparison, not estimates obtained from a real installation. Each entry includes all necessary modification, verification and deployment effort for the specified change. For the arithmetic, suppose that repeated changes require the same effort, and that their effects do not overlap.

| Policy changes | Interface changes | A: additional effort | B: additional effort, including installation |
| ---: | ---: | ---: | ---: |
| 2 | 1 | 48 hours | 78 hours |
| 4 | 1 | 84 hours | 90 hours |
| 5 | 1 | 102 hours | 96 hours |
| 5 | 2 | 114 hours | 126 hours |
| 6 | 2 | 132 hours | 132 hours |

With one interface change, five policy changes suffice to justify the additional design effort in B on this dimension. With two interface changes, six policy changes are needed merely to reach parity. More generally, if P is the number of policy changes and I the number of interface changes, B requires less effort only when 12P exceeds 36 + 18I. The comparison is about the composition of change, not simply its frequency. A procurement exercise that asks only how many releases a team can produce would fail to distinguish these cases.

In practice, the estimates would need to account for changes that affect policy and interfaces together. A provider might begin requiring additional evidence for every approval, making a new business rule inseparable from a revised communication protocol. A modular boundary that appeared sensible in the first evaluation might then prove insufficient. Maintaining the boundary may itself require work. Parnas's discussion of recovery from accumulated structural deterioration, on p. 284, is useful here: it directs attention to the work of discovering and reconciling divergent versions, not merely to the cost of adding another feature.

There is a contractual counterpart to this architectural problem. In sections III.A–B of [Williamson's revised prize lecture, published in the *American Economic Review* in 2010, pp. 679–680](https://doi.org/10.1257/aer.100.3.673) ([full paper](https://web.pdx.edu/~nwallace/EHP/TCEProgression.pdf)), he distinguishes adjustments that parties can make independently from those that require coordinated action, and relates the latter problem to the specificity of investments and unexpected disturbances. An organization may own a policy module yet still be unable to deploy a changed policy without a supplier's cooperation. Conversely, a managed product may permit that change without any supplier intervention. Ownership of the source is not a reliable proxy for the authority to make an operational change.

A useful acquisition exercise is therefore to take two different changes through the entire release process, rather than two examples of the same kind of customization. For each, establish which specification must change, whose authorization is required, which existing decisions must remain reproducible and whether deployment can proceed without a synchronized release elsewhere. The answer helps establish where the design and the contract should place the boundary. It also reveals a legitimate reason for accepting dependence: when a change genuinely requires several parties to act together, a well-defined arrangement for coordinating their work may be more valuable than nominal independence.

## The value of a credible exit

It is easy to mistake a data export for a migration plan. A collection of records may contain the current state of a process without retaining the decisions that produced it. A set of document references may point to files that are not included in the archive. An identifier that is unique inside one installation may collide with another identifier when two datasets are combined.

An exit test should therefore ask a replacement consumer to reconstruct a meaningful operation from the exported material. It might reconstruct an application with its attachments, its approval history and the version of the rule used to make the decision. It should verify that a corrected record is distinguishable from its previous version and that restrictions on access have not disappeared in translation.

The exercise is valuable even when no migration is planned. It reveals whether the organization possesses the information necessary to continue its own operation. The [UK Service Standard's technology guidance](https://www.gov.uk/service-manual/service-standard/point-11-choose-the-right-tools-and-technology) connects technology selection with lifecycle costs and the possibility of changing direction. The [open standards guidance](https://www.gov.uk/guidance/make-use-of-open-standards) addresses interoperability as a practical procurement concern.

An open format reduces one kind of dependence, but cannot by itself define the meaning of fields or reconstruct a missing authorization history. The same distinction applies to an API: a documented endpoint may accept a request without implementing the behavior required by a replacement system. Portability is demonstrated by an independent consumer, not merely by the presence of a download button.

There is also a time dimension to exit. Suppose a migration requires 160 staff-hours and the teams involved can allocate only 40 combined hours each week. At that rate at least four weeks of capacity must be reserved, even before allowing for sequential validation and external approvals. Increasing the number of people who can write an import script will not necessarily reduce the elapsed duration if only one person is authorized to validate the result.

## Security as a continuing responsibility

A comparison based exclusively on development effort leaves out the work of preserving trust. The fact that a system was reviewed before installation does not establish that it will remain secure as dependencies, operating systems and threats change. A supplier may perform some of this work centrally; an internal team must assign it to identifiable people.

[NIST's Secure Software Development Framework, version 1.1](https://csrc.nist.gov/pubs/sp/800/218/final), published in 2022, provides a vocabulary for discussing secure development with producers and purchasers. That common language is useful because a contractual promise of security has to be translated into operational practices. An acquisition needs to establish who can identify affected components, who prepares and tests an update, how a vulnerable installation is located and who decides whether an emergency change is acceptable.

A patch that exists but cannot be installed without a risky migration is not equivalent to a patch that has been applied successfully. An internal system that depends on a maintained library still needs someone to update the dependency. The same obligation exists when the library is packaged by a supplier, though the division of responsibilities may differ.

Availability commitments deserve similar scrutiny. A service may be available according to its own monitoring while an integration necessary to complete the organization's work is unavailable. A useful recovery exercise checks the entire path from input to verified output, including the restoration of data and the reconciliation of operations that were interrupted. The possibility of recovering a database is not equivalent to knowing which transactions completed before the interruption.

Security, continuity and correctness should establish minimum acceptable conditions. It is not sound to let an attractive aggregate estimate compensate automatically for an inability to protect information or produce legally necessary evidence. Among alternatives satisfying those conditions, costs and benefits can be compared. An alternative that fails a mandatory condition needs a credible remedy or should be excluded.

## Comparing uncertainty instead of pretending it away

An estimate is an argument about the future. It can be useful without being exact if it makes its uncertain premises visible. Consider the initial difference of 180 hours from the first example and several possible recurring differences.

| Monthly effort recovered | Months to recover initial effort |
| ---: | ---: |
| 5 hours | 36 |
| 10 hours | 18 |
| 15 hours | 12 |
| 20 hours | 9 |
| 30 hours | 6 |

The arithmetic is simple, but the important question is empirical: which of these differences can actually be established? A representative set of completed transactions can reveal the time spent correcting errors or waiting for a required intervention. A repeated trial with staff familiar with both alternatives can reduce the influence of initial unfamiliarity. The evaluation needs to preserve the distribution of cases instead of allowing an easy majority to hide difficult exceptions.

A one-factor sensitivity table is not a probability distribution. Workload growth may simultaneously increase reconciliation effort, support demand and the importance of a migration. Those uncertainties are related. Testing a combined scenario can reveal a result that would not appear when each factor is changed separately. Conversely, an extremely pessimistic scenario assembled from every individually adverse assumption may not be a plausible joint outcome. An honest analysis distinguishes sensitivity, likelihood and impact.

The same reasoning applies to time horizons. If a capability is needed for a limited period, a long recovery interval may be unacceptable. If it is expected to support an operation for years, the ability to adapt becomes more important. A nominal total over an arbitrary horizon cannot decide this on its own. Financial comparisons also need consistent timing and discounting assumptions; staff effort, service quality and risks should remain separately intelligible rather than being converted to a monetary equivalent without a defensible valuation.

## When building is rational

An internal implementation can be justified when an organization repeatedly confronts a capability whose semantics are specific to its work and whose evolution materially influences its performance. But specificity alone does not establish a case for building. A capability may be central to an operation while still being supplied adequately by a competitive market. The organization must be able to maintain what it owns.

The work of building includes finding the boundaries of the problem, establishing a reliable model, testing difficult cases, providing deployment and support, and transferring knowledge beyond the original developers. It also includes the unglamorous work of compatibility and removal. A prototype proves that a particular construction is possible. It rarely proves that maintaining the construction is the best use of a team's capacity.

Buying has its own discipline. The purchaser needs enough understanding to specify the service, evaluate integration behavior and negotiate the responsibilities that remain internal. Outsourcing the implementation does not outsource responsibility for the outcome. The organization should have the ability to determine whether the system is performing its intended function even if it never sees the implementation.

A practical decision record can therefore contain the minimum acceptable service, the responsibilities on either side of the boundary, a representative change and exit exercise, lifecycle resource estimates, and the assumptions capable of reversing the decision. It should be revisited when the actual operation provides new evidence. The decision may change without the original decision having been irrational: what matters is whether the premises were reasonable at the time.

There is nothing wrong with cheap software. A small, durable tool that solves a well-understood problem without imposing unnecessary work can be an exceptional acquisition. There is also nothing inherently prudent about an expensive platform or an internally developed system. The mistake is to confuse the price of access with the resources necessary to keep a service functioning. The value of an engineering decision is revealed not just at installation but at the first unexpected change, the first serious failure and the moment when the organization needs the freedom to choose again.
