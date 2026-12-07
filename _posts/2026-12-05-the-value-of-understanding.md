---
layout: post
title: "The value of understanding"
description: "What changes when producing software becomes easier than evaluating it?"
category: personal
topic: "Technology"
archive_order: 37
---

There is a peculiar asymmetry in software development. A program can be written in a few minutes whose consequences take considerably longer to understand. The person writing it may recognize the familiar vocabulary of a programming language, see a successful compilation and observe that its first execution produces a sensible result. None of those observations explains how it will behave when the assumptions of that first execution are violated.

Automatic code generation makes this asymmetry more visible. It is increasingly possible to obtain several plausible implementations before deciding precisely what a successful implementation ought to do. That is an extraordinary opportunity when the alternatives are cheap to evaluate. It is a less comfortable situation when each alternative demands an investigation of concurrency, persistence, security or a complicated business rule.

The important question is not whether a machine or a person wrote the program. A handwritten program can be wrong, and a generated one can be correct. What matters is the relationship between the artifact, the problem it claims to solve and the evidence that supports that claim. If the ability to produce the artifact increases, the ability to examine that relationship becomes more valuable, not less.

## An old distinction in a new setting

In his [1972 Turing lecture](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html), Edsger Dijkstra recalled an earlier expectation that programming would become straightforward once computers had sufficient capacity. Instead, greater computing power enlarged the range of problems people expected programmers to solve. The difficulty shifted rather than disappearing.

There is a parallel with automatic programming, although the analogy is not exact. A faster processor permits an existing computation to finish sooner or a larger one to be attempted. A code generator can alter the implementation itself. It can create additional abstractions, introduce a dependency or choose a protocol that was never considered by the person requesting the change. The means of production have become an additional source of design decisions.

Peter Naur approached programming from a different direction in his 1985 essay [Programming as Theory Building](https://doi.org/10.1016/0165-6074(85)90032-8). His concern was that a program and its documentation might survive while the understanding necessary to modify it was lost. He regarded the ability to relate the program to the activity it supported, to explain its decisions and to accommodate new requirements as a central part of programming.

The two perspectives are complementary without being identical. Dijkstra's argument invites attention to intellectual control over complexity. Naur's invites attention to knowledge that survives changes in the artifact. Neither requires a particular method of producing source code.

A system whose implementation can be regenerated is not necessarily a system whose design can be recovered. If a replacement implementation preserves the visible interface but silently changes the conditions under which an operation is committed, it has altered the system in a way that may be invisible to its ordinary callers. The central task is to identify the conditions that must survive regeneration.

## The timeout that syntax cannot explain

Consider a reservation service. A client sends a request to allocate one unit of stock. The connection fails before the client receives a response. Two histories are possible: the request never reached the point of allocation, or the allocation succeeded and its acknowledgment was lost.

The observation available to the client is identical in the two histories. Improving the readability of the exception handler cannot supply the missing information.

Suppose that the client must make one immediate decision: retry the operation or stop. Assume that a retry reaches the server successfully and that the operation is not inherently idempotent.

| State before the decision | Stop | Retry without stable operation identity |
| --- | ---: | ---: |
| Original allocation did not occur | 0 allocations | 1 allocation |
| Original allocation occurred | 1 allocation | 2 allocations |

Neither column guarantees exactly one allocation. This is an information problem before it is a programming problem.

[RFC 9110, section 9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) makes a relevant distinction between HTTP methods with idempotent intended effects and methods whose repetition may change those effects. Automatic retry after a communication failure is appropriate only under conditions that make repetition safe or establish that the first request was not applied. The fact that a request uses a familiar HTTP method is not sufficient evidence about how a particular application actually implements it.

One possible design associates the logical reservation with an operation identifier that remains stable across retries. The server records the identity and the allocation together within an appropriate atomic boundary. Repetition with that identity can then recover the existing result rather than creating another allocation. The server must also define how it handles an identity reused with a different payload.

The atomic boundary is essential. If the allocation is committed but the identity record is not, a subsequent attempt can still duplicate the effect. If the identity record is committed before the allocation and treated as a completed result, a subsequent attempt can incorrectly report success. An external physical action that cannot participate in the same transaction requires its own reconciliation or deduplication mechanism.

Even a sound implementation has a scope. If deduplication records expire, the contract needs to say what happens to a delayed retry. If there is a permanent network partition, the client cannot be promised a successful response within a fixed time. An at-most-once effect and eventual completion are different properties. A protocol might establish the former while remaining unable to establish the latter under continuing failures.

The table gives a useful way to review generated software. Rather than asking whether the retry loop looks idiomatic, ask which of the two histories it distinguishes, what information permits that distinction and where that information survives a process restart. If the answer is absent, another implementation of the same loop will not resolve the underlying problem.

## Correctness is a relationship

C. A. R. Hoare's 1969 paper [An Axiomatic Basis for Computer Programming](https://doi.org/10.1145/363235.363259) developed a way of reasoning about programs through assertions and rules of inference. Its significance here is not that every application must be proved by hand. It is that a claim about a program's behavior has conditions: what must hold before an operation and what must be true when it finishes.

Consider a sorting function. It would be tempting to describe its expected behavior by saying that the returned sequence is in ascending order. That condition alone permits a function that always returns an empty sequence. It also permits a function that drops repeated values, returning the distinct elements in ascending order.

A more useful specification for ordinary ascending integer sorting combines at least two properties:

- Every adjacent pair in the output is ordered.
- The output contains exactly the same number of occurrences of each value as the input.

The first establishes order. The second establishes preservation. Neither implies the other.

The following examples show how a weak check can accept an incorrect result.

| Input | Candidate output | Ordered? | Preserves multiplicity? |
| --- | --- | --- | --- |
| 2, 1, 1 | 1, 1, 2 | Yes | Yes |
| 2, 1, 1 | 1, 2 | Yes | No |
| 2, 1, 1 | empty | Yes | No |
| 2, 1, 1 | 2, 1, 1 | No | Yes |

An exhaustive small example makes the difference more precise. Take every finite sequence of length zero through four whose entries are chosen from 0, 1 and 2. There are 121 such sequences. Compare an ordinary numerical sort with two defective implementations: returning no values, or returning only distinct values in order.

| Implementation | Inputs satisfying order | Inputs satisfying order and preservation |
| --- | ---: | ---: |
| Numerical sort | 121 | 121 |
| Always empty | 121 | 1 |
| Sorted distinct values | 121 | 16 |

The model is deliberately finite. It establishes the counts for this particular input domain, not a theorem about the correctness of a language runtime or a sorting library. It nevertheless shows why an apparently comprehensive test suite can be weak if the condition it checks is incomplete.

For more complicated sorting operations, further requirements might be needed. Records with equal keys may have to preserve their relative order. A comparator must satisfy the relationship required by the chosen algorithm. Limits on memory consumption or a prohibition on modifying the original input introduce additional obligations. Correctness is relative to these stated conditions rather than to the name of the function.

This also shows why verification cannot be reduced to the ability to generate tests. If implementation and test generation both inherit the same incomplete specification, they can agree while the software remains wrong. Agreement between artifacts is meaningful only to the extent that the conditions being checked correspond to the actual requirements.

## Evidence that can disagree with the implementation

A valuable verification mechanism is one that can expose a defect in the implementation even when the implementation looks plausible. It can take several forms, and their strengths differ.

Property-based testing, for instance, explores properties over generated inputs rather than relying exclusively on a collection of handpicked examples. Claessen and Hughes's [QuickCheck paper](https://doi.org/10.1145/351240.351266), published in 2000, provided an influential implementation of this approach for Haskell. Its central practical value is that a compact description of a property can be exercised over many inputs. A generator must still be designed so that relevant edge cases are encountered.

For the sorting example, the preservation property is easy to express independently of the algorithm. For a financial or inventory system, a conservation property may be more revealing than a list of expected outputs from individual requests. For a parser, one useful property may concern the behavior of serializing and reparsing valid structures, subject to the format's rules for equivalence. Each test derives its value from the relationship between the asserted property and the problem.

An independent reference implementation is another possibility. A slow, straightforward algorithm can sometimes establish expected results for small inputs against which an optimized implementation is compared. This is useful in numerical computing, optimization and data structures, where the production algorithm may be difficult to inspect. It is not independence merely to express the same faulty algorithm in another language.

A model of a concurrent protocol allows a different investigation. By enumerating a bounded set of event orderings, a model can expose a state that ordinary sequential tests rarely visit. But a successful model check is conditional on the abstraction, bounds and assumptions. Establishing correspondence between the model and the deployed system remains separate work.

| Evidence | Principal question |
| --- | --- |
| Example-based test | Does the implementation handle this specified case? |
| Property-based test | Is a chosen invariant preserved across explored inputs? |
| Reference comparison | Does an independently constructed computation agree? |
| Bounded state exploration | Does an unwanted state occur in the explored model? |
| Operational observation | Does the running service exhibit an expected or unexpected behavior? |

These approaches need not compete. A test reproducing an incident can become a permanent example; a property can explain why that incident belonged to a larger family; a model may show how the family arises. Understanding increases when the evidence is organized around the claim rather than accumulated as an undifferentiated volume of successful executions.

The same principle applies to explaining a generated program. A fluent account of its intended behavior is a hypothesis. If the account says that a mutation is atomic, the relevant evidence concerns the actual transaction boundary and failure behavior. A description that cannot be contradicted by a particular observation is not yet a useful engineering explanation.

## Where the production bottleneck moves

Productivity studies offer a necessary qualification to any universal claim about automatic programming.

A [2023 controlled experiment by Peng and colleagues](https://arxiv.org/abs/2302.06590) reported a substantial reduction in completion time for participants using an AI coding assistant to implement a defined JavaScript HTTP server task. A [2025 randomized study by Becker and colleagues](https://arxiv.org/abs/2507.09089) investigated a different setting: 16 experienced contributors undertaking 246 tasks in mature open-source repositories. It found that access to the tools available during its study period increased completion time by 19%.

These results concern different tools, tasks, participants and definitions of completion. The first does not establish that every maintenance task becomes easier; the second does not establish that automatic code generation inherently slows experienced programmers. In a [February 24, 2026 methodological update](https://metr.org/blog/2026-02-24-uplift-update/), the latter research group described difficulties with a follow-up experiment, including selective participation and measuring work involving concurrent agents. Its researchers judged their subsequent data insufficient for a reliable estimate of the magnitude of the contemporary effect.

A productive way to read this evidence is to ask which work is being accelerated. Implementing a well-defined interface with readily available tests is not the same task as discovering the hidden assumptions of a mature service and preserving them while changing it.

Consider a hypothetical process with an unrestricted supply of proposed changes. Ten candidates are generated daily, but the available reviewers can evaluate only two. Assume for simplicity that every reviewed candidate is accepted and no additional work is required. After five days the review queue has accumulated forty candidates. Doubling generation capacity without changing review capacity increases that queue to ninety.

| Daily generation | Daily review capacity | Reviewed over five days | Unreviewed after five days |
| ---: | ---: | ---: | ---: |
| 10 | 2 | 10 | 40 |
| 20 | 2 | 10 | 90 |
| 10 | 5 | 25 | 25 |

This is a bookkeeping model, not a measured development process. It omits selection, rework, abandonment and differences in candidate value. Its purpose is to isolate the limiting stage.

A sensible team may not allow a queue like this to form at all. It can discard candidates quickly, constrain generation to a prioritized set of requirements or improve the evidence accompanying each change. Automatic generation can also increase evaluation capacity through better test construction, simpler reproductions and search for counterexamples.

The lesson is not that every proposal needs the same exhaustive treatment. It is that an improvement in generation speed is most valuable when it improves the rate of acceptable, useful outcomes. An engineer evaluating a tool should examine both the time saved writing and the time required to identify incorrect assumptions, integrate the result and establish the behavior that matters.

## Learning is not the same task as production

A student writing a sorting routine and a professional integrating a sorting library may have completely different reasons for their activity. The professional's purpose is often to obtain an operation with reliable semantics. The student's purpose may be to learn how a loop invariant relates a sequence of intermediate states to a final result. Delegating implementation can be entirely appropriate in the first case and undermine the purpose of the second.

There is empirical reason to distinguish the performance of an assisted task from the acquisition of transferable skill. In a [2025 field experiment in high-school mathematics](https://doi.org/10.1073/pnas.2422633122), Bastani and colleagues compared different forms of AI assistance. The unrestricted interface improved assisted practice performance but was associated with worse subsequent unaided assessment results. A version designed around instructional safeguards mitigated that disadvantage. The setting was mathematics education, not professional programming, so it does not establish the magnitude or even the existence of a corresponding effect in software engineering.

It does suggest a useful distinction for engineering education. A tool can answer a question without requiring the learner to construct a representation of the problem. Alternatively, it can challenge that representation: ask for a counterexample, require a prediction before executing a program, or reveal a failed assertion without immediately explaining the cause.

A person who can predict which state a program enters after a failure has acquired a capability that can be exercised on a new problem. A person who can reproduce a particular successful prompt may have acquired a useful workflow, but that is a different capability. Both can be valuable. They should not be confused in assessments or in decisions about how junior engineers develop.

The implication is not that professional development must preserve manual labor for its own sake. Modern engineering already delegates enormous amounts of work to libraries, compilers and databases. Competence includes knowing which guarantees these components provide and when their abstractions cease to be adequate. The same standard should apply to generated implementations.

## Understanding as an organizational capability

Understanding need not reside exclusively in a single engineer's memory. A carefully maintained set of decision records, executable properties, representative failure reproductions and explicit interface contracts can preserve important parts of it across changes in personnel and tools.

But the existence of documents does not establish the existence of understanding. A decision record that says a component was selected for scalability has little explanatory value if it cannot identify the workload or limit that drove the selection. A test that checks only the response status of a reservation request does not preserve knowledge about duplicate allocations. A large architectural diagram can describe the location of components without explaining their obligations to each other.

Useful documentation answers questions a future maintainer is likely to face. Which effects may already have occurred when a request times out? Which changes are safe to deploy independently? What observable conditions invalidate an assumption about data freshness? What is the smallest example that reproduces a known failure? These questions connect architecture to evidence.

This approach leaves considerable room for automation. Generating candidate implementations, exploring boundary cases and searching for conflicting assumptions are legitimate ways to expand the engineer's reach. Verification itself can be automated, provided the resulting evidence remains inspectable and the limitations of the checks are understood.

The boundary is not between work done by a human and work done by a machine. It is between a system whose behavior can be investigated and one whose behavior is accepted because producing another version is easy. The former can improve through criticism. The latter can accumulate complexity faster than anyone can establish whether the changes are beneficial.

The value of understanding is therefore practical rather than nostalgic. It is the ability to make a new decision when circumstances change, using evidence rather than familiarity with the previous solution. A tool that helps an engineer acquire and preserve that ability is doing more than writing code. It is improving the conditions under which reliable software can be developed.
