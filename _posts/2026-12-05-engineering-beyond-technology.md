---
layout: post
title: Engineering beyond technology
description: Why understanding the business matters more than choosing a technology.
archive_order: 7
---

There is a peculiar moment in the development of an enterprise system when the technical discussion becomes extraordinarily precise and the purpose of the system becomes almost impossible to describe. The team can explain the structure of a database, the responsibilities of several services and the process by which a new version reaches production. Yet the question of what a person should be able to do tomorrow that they cannot do today receives a remarkably vague answer.

This is not an argument against technical ambition. There are problems for which a better compiler, a more efficient storage engine or a different algorithm changes what is practically possible. But the choice of technology cannot determine whether a system is solving the right problem. That requires a kind of engineering work that takes place partly outside the computer: understanding the activity being represented, deciding which of its properties matter and establishing what evidence would justify changing it.

## Understanding precedes abstraction

In his 1987 essay [No Silver Bullet](https://doi.org/10.1109/MC.1987.1663532), Frederick Brooks distinguished the inherent conceptual difficulties of software from difficulties associated with the available means of implementation. His discussion of requirements refinement is particularly important. The person commissioning software may be quite familiar with the operation but may never have needed to express its rules with the precision that an executable system requires.

Consider a distribution business asking for a scheduling application. The phrase sounds sufficiently specific to begin selecting libraries, drawing screens and designing tables. It is not specific enough to determine whether a particular schedule is acceptable.

A delivery window might represent a contractual obligation, an estimate communicated to a customer or a period during which a recipient is physically present. Each interpretation implies different consequences when a vehicle is late. A driver might be qualified to handle one category of goods but not another. A journey that appears possible in a distance matrix might be impossible under restrictions on working time. Some restrictions are imposed by the physical world, some by law, others by negotiated commitments or operating policy.

The design problem is not to collect all these statements indiscriminately and encode them as equally important conditions. It is to discover which statements describe facts, which establish prohibitions and which express preferences. A schedule that violates a mandatory qualification cannot become acceptable merely because it saves sufficient travel time. A preference for a familiar route may legitimately be traded against other preferences. The distinction changes the mathematical model, the user interface and the responsibility of whoever approves the result.

The alternative interpretation of the same request is that the organization does not primarily need better schedules. It may need more reliable information about vehicle availability, a way of recording promises consistently or a procedure that prevents incompatible commitments from being made before a planner sees them. Optimizing a plan assembled from unreliable information may create a more sophisticated representation of an existing misunderstanding.

The first responsibility of engineering is therefore to establish the relationship between the problem as stated and the operation as experienced. A prototype can contribute to that investigation, but an attractive prototype should not settle the question by making its particular representation appear inevitable.

<figure class="technical-figure">
  <img src="/assets/diagrams/engineering-beyond-technology.svg" alt="Observe workflow, define the problem, implement a solution and validate it in use" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. A change in implementation is meaningful only in relation to the operational problem and the evidence obtained in use.</figcaption>
</figure>

## The limits of a successful transaction

The difference between a technical event and an operational fact becomes particularly visible when information crosses a boundary between systems.

Imagine a warehouse application that allocates an item to an outgoing shipment. The allocation request succeeds in the warehouse database and an external fulfilment application is notified. The notification arrives, but its acknowledgement is lost. From the sender's perspective, the operation has not been confirmed. From the recipient's perspective, the allocation may already have been recorded.

The obvious technical intervention is a retry. Whether this is correct depends on the meaning of the operation. If the recipient treats each delivery of the message as a new allocation, a retry may reserve the same quantity twice. If the recipient recognizes a stable operation identity and can retrieve the existing result, the same retry can instead be used to resolve uncertainty. The stable identity must survive the failure that caused the retry, and the record of processing must be coordinated with the relevant state change.

The language or framework used by either application does not resolve the ambiguity. Neither does the declaration that a message broker provides a particular delivery guarantee. The question concerns the state of a business operation, which may cross several independently durable systems.

This is an application of the boundary question explored by Saltzer, Reed and Clark in their 1984 paper [End-to-End Arguments in System Design](https://doi.org/10.1145/357401.357402). A lower-level mechanism may reduce the likelihood or frequency of a problem without establishing the property required by the application as a whole. Reliable transport is valuable, but successful transport and successful fulfilment are not synonymous.

A useful description of the proposed allocation system would identify the states from which a decision can safely be made.

| Observed evidence | What can reasonably be concluded |
| --- | --- |
| A request has been queued | The sender intends to request allocation |
| The recipient confirms a durable allocation | The recipient reports an allocation associated with the operation identity |
| No response has arrived | The outcome is not yet established |
| A shipment has physically left | The operation has crossed a physical boundary requiring a different correction procedure |

The final row is as significant as the first three. Reversing a database transaction and recalling a shipment are different operations. A software abstraction that presents them as equivalent might conceal the very situation that requires human attention.

Such examples make it clear why familiarity with the organization is not a substitute for technical competence and why technical competence cannot substitute for familiarity with the organization. The difficult work is connecting the two.

## Improving the operation rather than the component

Efficiency is often described through measures that are easy to gather from a computer. Response latency, request throughput and resource utilization are useful technical observations. Their value depends on their relationship to the work that the computer supports.

Suppose a service desk has a two-stage process for resolving routine requests. In a deliberately simplified hypothetical model, the first stage can process 24 cases per hour and the second can complete 12. Requests arrive at a rate of 18 per hour. Assume uninterrupted arrivals, fixed capacity and no alternative route for a request.

During each hour, the first stage can process the incoming 18 cases, but the second stage completes only 12. Six cases accumulate. At the end of eight hours the difference between arrivals and completions is 48 cases. Doubling the first stage's capacity from 24 to 48 per hour does not change this result.

| Arrangement | First stage capacity per hour | Second stage capacity per hour | Backlog increase after eight hours |
| --- | ---: | ---: | ---: |
| Initial process | 24 | 12 | 48 |
| Faster first stage | 48 | 12 | 48 |
| Additional second-stage capacity | 24 | 24 | 0 |

This is not a stochastic simulation or a prediction of an actual service desk. In practice, arrivals vary, cases differ in difficulty and staff may need to stop one kind of work to attend to another. Even when average capacity exceeds average demand, queues can form. The example isolates a particular mechanism: increasing the capacity of a stage that is not limiting the overall process may leave total output unchanged.

John Little's [1961 proof of the queuing relation](https://doi.org/10.1287/opre.9.3.383) offers another perspective. Under the appropriate stable-system assumptions, the mean number of items in a system equals the effective arrival rate multiplied by the mean time they spend there. At a stable throughput of 12 cases per hour, an average of 36 cases in the system corresponds to a mean residence time of three hours. That relation should not be applied as a steady-state estimate to the indefinitely growing queue in the preceding example.

The distinction between average residence time and the duration of a software call changes the investigation. A request may spend seconds being processed and hours waiting for missing information, authorization or capacity. Improving the seconds is worthwhile if it materially affects the service, but the waiting must be measured before it can be addressed.

This also places a responsibility on the people defining performance targets. An application can report that it processed every request rapidly while the organization is still unable to complete the underlying work. The measurement boundary may be technically consistent and operationally misleading.

## Architecture as a decision about change

In 1972, David Parnas published [On the Criteria to Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623). The contribution was not simply an argument for dividing programs into parts. It examined how the choice of division affects comprehensibility and the ability to modify a system. The reasons for drawing a boundary deserve at least as much attention as its visible structure.

An application that manages service appointments might need a calendar, customer records, worker qualifications and an assignment procedure. A division into modules based exclusively on the screens used by employees would distribute many common decisions throughout the application. Changing the meaning of a qualification could then require independent modifications in booking, rescheduling and reporting.

A division that contains the qualification rules behind a stable interface may reduce this problem. But it introduces a further question: what is the interface actually promising? A request to determine whether a person is qualified must sometimes include the time at which the work will occur, the type of work, the validity of a certificate and the applicable operating policy. A Boolean answer without a defined context could be inadequate even when its implementation is clean.

An engineer should also distinguish a boundary in the source code from a boundary in deployment. A separately deployed service permits independent release and resource allocation, but it introduces communication failures, compatibility obligations and operational coordination. A module inside one process may provide a suitable separation of responsibilities without those additional costs. Both designs can be reasonable. The evidence that justifies them differs.

An important test of a proposed architecture is to imagine a specific change: a qualification becomes time-limited, a second jurisdiction introduces another rule, or an existing record needs to be interpreted under the policy that applied when it was created. Identify which parts would change, which historical information must remain available and which interfaces have become invalid. This exercise is more revealing than counting services or inspecting the appearance of a dependency diagram.

Designing for change does not imply anticipating every possible future requirement. Prematurely general interfaces can make a system difficult to understand while preserving little useful flexibility. The objective is to isolate decisions that have a credible reason to change, not to invent a mechanism for every conceivable variation.

## Knowing whether the system is correct

NASA's [technical requirements guidance](https://www.nasa.gov/reference/4-2-technical-requirements-definition/) explicitly relates requirements validation to stakeholder expectations, operational concepts and mission constraints. Its context is different from that of an ordinary enterprise application, but the distinction it makes is valuable: demonstrating that an implementation meets a written requirement does not establish that the requirement adequately describes the intended service.

A requirement that every appointment have an assigned technician is easy to express and test. It may be wrong. If no qualified technician is available, an explicit unassigned state with an escalation procedure may represent the situation more accurately than an assignment manufactured to satisfy a database constraint.

The distinction is between an invariant that must always hold and an operational objective that can be impossible to achieve. A program can be required never to claim a technician is qualified without appropriate evidence. It cannot guarantee that a qualified technician exists at every requested time.

| Requirement | Appropriate evidence |
| --- | --- |
| Never assign an ineligible worker | Constraint verification, boundary and negative tests |
| Identify unavailable capacity | Constructed shortage cases and review of the resulting explanation |
| Reduce the time needed to prepare a plan | End-to-end comparison under comparable workloads |
| Enable an operator to correct an assignment | Task-based evaluation of the correction and its consequences |

Tests are essential, but each test establishes something under a particular set of assumptions. A finite set of acceptance scenarios may demonstrate that the system behaves as expected in those situations. It does not establish that all relevant situations have been identified.

Nancy Leveson's [Engineering a Safer World](https://doi.org/10.7551/mitpress/8179.001.0001) approaches safety through the interactions of a larger system rather than treating component failures as the sole explanatory mechanism. The implications extend beyond safety-critical industries: a collection of individually functioning components can still permit an undesirable overall outcome when their interactions, feedback or governing constraints are inadequate.

For example, a cancellation application can correctly record a cancellation, and a dispatch application can correctly act on the most recent instruction it has received. If the cancellation fails to reach dispatch before a vehicle departs, both components may have followed their local rules. The failure is in the coordination of the operation. Testing either application independently is necessary but insufficient to establish timely cancellation of the shipment.

Security has a similar relationship to the larger design. [NIST SP 800-160 Volume 1 Revision 1](https://csrc.nist.gov/pubs/sp/800/160/v1/r1/final) situates trustworthiness within systems engineering across the life cycle. A permission model must be related to what an authorized person can legitimately do, the information required to make the decision and the consequences of mistakes. The existence of authentication does not establish that an approval procedure is appropriate.

## The knowledge that remains after deployment

Peter Naur's 1985 essay [Programming as Theory Building](https://doi.org/10.1016/0165-6074(85)90032-8) offers a different account of programming from the production of executable text. It gives particular importance to the understanding developed by the people who connect the program to the problem it solves. The perspective is especially useful for software expected to evolve.

A maintained application should not depend entirely on the recollection of a single person. But transferring a repository, even one with extensive documentation, is not equivalent to transferring complete understanding. The receiving team needs to know why certain alternatives were rejected, which constraints are genuine and how to recognize a situation for which an assumption no longer holds.

One way of preserving useful knowledge is to record the connection between an operational rule and the evidence that led to its implementation. A decision record that merely announces the chosen database is of limited help to someone considering a migration. A record explaining the consistency requirement, the expected access patterns, the failure modes considered and the properties that a replacement must preserve has continuing practical value.

An executable test can preserve part of that knowledge by expressing a counterexample that once exposed an error. A test containing an unexplained collection of inputs and outputs may still be difficult to interpret when a requirement changes. The aim is not to document every line of code. It is to retain the reasons that make important behaviour intelligible.

There is a genuine tension between the time needed to produce such evidence and the immediate pressure to deliver functionality. The appropriate level of detail depends on the consequences of being wrong, the expected lifetime of the system and the difficulty of recovering knowledge later. A disposable tool need not be treated as a long-lived institutional system. A system that determines entitlements, allocates scarce resources or records commitments deserves greater care.

## The decision not to build

Understanding an operation can lead to a conclusion that is professionally uncomfortable: the requested software may not be the best intervention.

If two departments repeatedly disagree about the meaning of a status, introducing an automated synchronization process may distribute the disagreement more efficiently. If requests are delayed because the organization has insufficient authorized decision-makers, redesigning a form might help but cannot alone create the necessary capacity. If an existing system already provides the required functionality, an integration or a change in procedure may be more valuable than replacing it.

There are also circumstances in which a new technical capability genuinely removes a constraint. A reliable import process may make information available that could not otherwise be used in time. An optimization method may discover workable plans in a problem that cannot be examined manually at sufficient scale. A local computation may allow an operation to continue during a network interruption. The decision to build is justified when the connection between that capability and the operational benefit can be explained and evaluated.

The same standard applies to the decision to retain an existing system. Stability is valuable, but the absence of a visible failure is not proof that continued maintenance is the right course. Unsupported dependencies, loss of understanding, difficult recovery and accumulated exceptions may gradually narrow the organization's choices. Replacing a system can be justified by these risks, provided the replacement preserves the obligations that the old system actually fulfils.

Engineering judgement involves comparing these alternatives rather than treating novelty or continuity as a virtue in itself. The best evidence is often a small investigation that changes the decision: a representative workload, an operational walkthrough, a failure reconstruction or a constrained prototype.

## What makes the work valuable

The history of computing contains repeated advances that make formerly difficult implementation tasks routine. Such advances deserve recognition. They allow engineers to attempt problems that would otherwise remain inaccessible. But making the representation of a decision easier does not establish whether that decision is justified.

The measure of an enterprise system should be related to the activity it is intended to improve: whether a person can complete a task reliably, whether the organization can account for an important decision, whether a failure can be recovered without disproportionate disruption and whether the system can adapt when the underlying conditions change.

Technical precision is indispensable to achieving these outcomes. It is most valuable when directed by an equally precise understanding of the world outside the program. A good abstraction is not merely an elegant representation. It preserves the distinctions that matter and makes the consequences of a decision easier to examine.

That is why engineering extends beyond technology without diminishing the importance of technology itself. Its subject is the relationship between a technical possibility and a human purpose. The work is complete not when the implementation is impressive, but when there is sufficient evidence that the chosen intervention serves that purpose.

## References

- Frederick P. Brooks Jr., [No Silver Bullet: Essence and Accidents of Software Engineering](https://doi.org/10.1109/MC.1987.1663532), 1987.
- David L. Parnas, [On the Criteria to Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623), 1972.
- Jerome H. Saltzer, David P. Reed and David D. Clark, [End-to-End Arguments in System Design](https://doi.org/10.1145/357401.357402), 1984.
- John D. C. Little, [A Proof for the Queuing Formula: L = λW](https://doi.org/10.1287/opre.9.3.383), 1961.
- NASA, [Systems Engineering Handbook, Technical Requirements Definition](https://www.nasa.gov/reference/4-2-technical-requirements-definition/).
- Nancy G. Leveson, [Engineering a Safer World](https://doi.org/10.7551/mitpress/8179.001.0001), 2012.
- NIST, [Engineering Trustworthy Secure Systems, SP 800-160 Volume 1 Revision 1](https://csrc.nist.gov/pubs/sp/800/160/v1/r1/final), 2022.
- Peter Naur, [Programming as Theory Building](https://doi.org/10.1016/0165-6074(85)90032-8), 1985.
