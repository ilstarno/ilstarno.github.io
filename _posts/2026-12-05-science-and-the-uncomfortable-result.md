---
layout: post
title: "Science and the uncomfortable result"
description: "Why a failed experiment can be more useful than a convincing demonstration."
category: personal
topic: "Science"
archive_order: 42
---

In November 1887, Albert Michelson and Edward Morley published an experiment whose most interesting feature was what the apparatus had failed to reveal. Their optical instrument had been designed to detect a consequence of the Earth's motion through a stationary luminiferous ether. The predicted displacement of the interference pattern was about four-tenths of a fringe under their stated assumptions. The observed displacement was much smaller.

The difficulty was not that they had obtained an untidy set of numbers. The difficulty was that a quantitative expectation had survived the design of an elaborate experiment but not its confrontation with the observations. Their paper is worth reading because it exposes the distance between these two achievements: constructing an instrument capable of testing an idea, and establishing what its measurements permit one to conclude.

A century later, an engineer comparing two implementations of a document parser faces a structurally similar problem. The scale and consequences are different, but the result still depends on an explanation of what an instrument measures. A faster run might establish a better algorithm, a favorable memory state, a different amount of work, or some combination of these. Until the experiment separates those possibilities, the most impressive number may be its least informative feature.

The value of an uncomfortable result lies in its capacity to discriminate between explanations. An experiment that cannot disappoint its author cannot do much to distinguish a theory from its competitors.

## What Michelson and Morley actually established

The [1887 paper](https://doi.org/10.2475/ajs.s3-34.203.333), especially its discussion of the observations on pages 340–341, is more interesting than the familiar textbook summary of an experiment that disproved the ether.

A beam of light was divided and sent along different optical paths. After reflection, the returning beams could interfere. Changes in the relative travel times would manifest themselves in changes in the interference pattern. Rotating the apparatus exchanged the orientations of the paths relative to the hypothesized motion. This arrangement allowed a very small effect to be inferred from a pattern rather than requiring a direct measurement of the travel time of a single beam.

The authors estimated a displacement of 0.4 fringe from the Earth's orbital motion in the model under consideration. They judged the actual displacement to be below one twentieth of that prediction, and probably below one fortieth. These were their estimates of the observed effect, not a confidence interval in the modern statistical sense.

The quantitative reasoning is important. In their model the displacement varies with the square of the relative velocity. Reducing the predicted displacement by a factor of forty would therefore reduce the inferred velocity by approximately the square root of forty, not by forty. An experiment can place a useful limit on a proposed mechanism even when the quantity being sought cannot be resolved precisely.

The result did not logically eliminate every imaginable theory involving an ether. Alternative accounts could alter assumptions about the interaction between matter and the medium or the behavior of measuring instruments. The [American Physical Society's historical account](https://www.aps.org/apsnews/2007/11/november-1887-michelson-uminiferous-ether) discusses the contraction proposals associated with FitzGerald and Lorentz. A particular failed prediction can motivate the revision of an auxiliary assumption rather than the immediate abandonment of an entire theoretical framework.

That possibility is not a defect of scientific reasoning. Experiments necessarily involve more than the hypothesis they are designed to test. The optical model, the apparatus, the environmental conditions and the interpretation of the observations enter together. The decisive issue is whether a revised explanation has independent consequences that can themselves be investigated.

An adjustment which merely accommodates an existing result and one which predicts a new, previously unobserved phenomenon have different evidential standing. The latter exposes the revised theory to additional risk. The former may be necessary, but it has not yet earned the same confidence.

## When the anomaly belongs to the instrument

In September 2011 the OPERA collaboration reported an apparent excess in the velocity of neutrinos traveling from CERN to the underground laboratory at Gran Sasso. The distance was about 730 kilometres. The discrepancy was small relative to the flight time but large relative to the estimated timing uncertainty. If interpreted as a property of the neutrinos, it would have had profound implications for physics.

The announcement and its successive corrections are preserved in [CERN's account of the measurement](https://home.cern/opera-experiment-reports-anomaly-in-flight-time-of-neutrinos-from-cern-to-gran-sasso/). The sequence matters more than the familiar anecdote about a cable.

The measurement required two geographically separated systems to agree about the time of departure and arrival. The observations depended on geodesy, synchronization, transmission delays and detector electronics. Repeating the event measurement could improve precision without necessarily revealing a persistent offset in that chain.

In November 2011 a specially structured beam provided a check on the association between detected events and the originating pulses. That experiment did not remove the anomaly. By February 2012, however, two possible instrumental effects had been identified: one concerning the timing oscillator, the other the optical connection carrying the external clock signal. Their possible contributions had opposite signs.

In March the ICARUS experiment, using independent timing, reported a result compatible with the speed of light. In June CERN announced the agreement of four experiments on a result consistent with that limit. The later [OPERA analysis of the dedicated 2012 measurements](https://arxiv.org/abs/1212.1276) reported an arrival-time difference for muon neutrinos of 0.6 nanoseconds, with statistical uncertainty of 0.4 nanoseconds and systematic uncertainty of 3.0 nanoseconds.

The [first version of the collaboration's paper](https://arxiv.org/pdf/1109.4897v1), submitted on 22 September 2011, is important in its own right. It reported an early arrival of 60.7 nanoseconds, with statistical and systematic uncertainties of 6.9 and 7.4 nanoseconds respectively. The conclusion on page 22 explicitly left open the possibility of unidentified systematic effects rather than advancing a new physical theory. The [version history](https://arxiv.org/abs/1109.4897) preserves the distinction between that original report and the revision of July 2012.

The reported six-sigma discrepancy was conditional on the measurement model and its uncertainty budget. Combining the two stated uncertainties in quadrature gives approximately 10.1 nanoseconds; dividing 60.7 by that quantity gives about six. The arithmetic was not the problem. An error omitted from the measurement model is not necessarily represented by the uncertainties assigned to the components already in it. A very small probability under the specified model cannot by itself identify the physical or instrumental assumption that has failed.

This history illustrates the distinction between precision and validity. A persistent timing offset will remain in the average of many observations. Collecting more events improves the estimate of the biased quantity. A second instrument, with a different error structure, can be much more informative than another million observations made with the first.

A negative result therefore need not belong to the original theory. It can belong to the theory of the instrument. The original anomaly deserved examination because the measurement appeared to be incompatible with established physics. The subsequent work deserved equal attention because it tested the possibility that the apparent incompatibility had arisen in the measurement chain.

There is a danger in both directions. Treating every anomaly as revolutionary is not justified; dismissing every anomaly because established theory is successful is equally unsatisfactory. The useful response is to identify measurements that would behave differently under the competing explanations.

## The evidence that survives a repair

Repairing an apparatus changes its future behavior. It does not automatically tell us how the apparatus behaved before the repair. This was a particularly difficult part of the OPERA investigation: the neutrino observations used in the original analysis spanned several years, whereas the faulty connection was examined after that period.

The [July 2012 revision of the original paper](https://arxiv.org/pdf/1109.4897v4), section 6.1, reports that the measured delay in the underground optical timing link exceeded its earlier calibration by 73.2 nanoseconds. The collaboration also found a frequency offset in the local clock, whose influence depended on the position of an event within the acquisition cycle. Its corrected analysis of the 2009–2011 observations gave an arrival-time difference of 6.5 nanoseconds, with a statistical uncertainty of 7.4 and asymmetric systematic uncertainties of +8.3 and −8.0 nanoseconds.

An ingenious check was possible because the nearby LVD detector had recorded some of the same cosmic-ray muons as OPERA. The [joint LVD–OPERA study](https://arxiv.org/abs/1206.2488) found a change of roughly 73 nanoseconds in the relative timing between the detectors across the period of interest. This evidence did not depend on the neutrino beam's flight time. It was valuable not as a new measurement of neutrino velocity but as a record of the historical behavior of the measuring system.

The later [dedicated measurement report](https://arxiv.org/pdf/1212.1276), sections 4–6, also distinguishes four analysis methods that shared some instrumentation and event data. The most precise combination relied principally on two methods with different timing arrangements, while retaining an allowance for their remaining common systematic uncertainty. Its 2012 measurements constrained the fractional departure of the muon neutrino velocity from light speed to between −1.8 and +2.3 parts per million at 90% confidence.

This distinction can be expressed without reproducing the physics experiment. Imagine two thermometers measuring the same stable temperature. Each has independent random uncertainty of four degrees and a shared calibration uncertainty of three degrees. Assume the uncertainty components are independent except for that common calibration term. A single reading then has a standard uncertainty of five degrees. Averaging two readings reduces it to approximately 4.12 degrees, not 3.54 degrees as a calculation treating the readings as entirely independent would suggest.

With one hundred such readings the uncertainty of the mean would still be approximately 3.03 degrees. Better repetition cannot remove a calibration term common to every reading. An independently calibrated thermometer might address that limitation, but only if its calibration really were independent. Agreement between displays does not establish independence between their instruments.

The same problem arises when two programs validate a document through a shared decoding library. Agreement between their outputs may be strong evidence about their differing application logic, but weak evidence about the correctness of the decoder. A useful comparison identifies which assumptions the two implementations share, rather than simply counting the number of implementations that agree.

## Three quantities which must not be confused

Suppose an engineering experiment estimates the reduction in processing time introduced by a new implementation. There are at least three different questions. Is the measured change distinguishable from ordinary variability? Is it large enough to matter? Is the improvement attributable to the mechanism proposed by the author?

A statistical test can help with the first question. A declared engineering tolerance can help with the second. A controlled design, including measurements of intermediate quantities, can help with the third. No one of these answers automatically supplies the others.

The [American Statistical Association's 2016 statement](https://doi.org/10.1080/00031305.2016.1154108) makes a particularly relevant distinction between the magnitude of an effect and the statistical evidence against a specified model. Its subsequent [2021 task force statement](https://magazine.amstat.org/blog/2021/08/01/task-force-statement-p-value/) also makes clear that significance testing has a legitimate place in inference. The problem is not the existence of a threshold; it is making a threshold carry the entire argument.

For a concrete example, imagine that a system must demonstrate performance equivalence within five milliseconds before two implementations can be considered interchangeable. The following are hypothetical estimates and 90% confidence intervals for the difference in latency, expressed as new minus old. They are deliberately constructed examples, not measurements of any deployed system.

| Estimated difference | Interval | Interpretation relative to the declared tolerance |
| --- | --- | --- |
| 0 ms | −20 to +20 ms | Too imprecise to establish equivalence |
| +1 ms | −2 to +4 ms | Supports equivalence within ±5 ms |
| +8 ms | +6 to +10 ms | Supports a practically important slowdown |
| +4 ms | +2 to +6 ms | Suggests a slowdown; practical importance remains uncertain |

Under the usual assumptions of the two one-sided tests procedure at the 5% level, a 90% confidence interval entirely within the predeclared equivalence bounds supports equivalence. A confidence interval containing zero but extending well beyond the bounds does not. Daniël Lakens develops this reasoning in his [2017 primer on equivalence tests](https://doi.org/10.1177/1948550617697177).

The tolerance should be derived from a requirement, not selected after the results become available. Five milliseconds might be immaterial in an overnight data transformation and consequential in a repeatedly executed interactive path. An equivalent average can also conceal unacceptable changes in memory usage or tail latency.

The distinction between a small effect and insufficient precision is one of the most useful forms of negative knowledge. It tells us whether the next decision should be to abandon an optimization, collect better evidence, or change the question.

## What does a faster parser prove?

Consider the parser example more closely. A benchmark reports that a new implementation completes the same document in half the elapsed time. Even with perfectly accurate timing, the observation is compatible with several explanations.

The new parser might genuinely execute fewer instructions for the same work. It might avoid allocating temporary objects. It might reuse a decoded representation left by a previous invocation. It might return before resolving some references that the previous implementation resolved eagerly. It might silently accept malformed input that the previous implementation detected.

These are not equivalent engineering achievements. Reusing a decoded representation can be valuable, but its benefit depends on reuse frequency, invalidation rules and memory limits. Deferring work may improve the initial response while transferring latency to subsequent operations. Omitting work required by the contract is a correctness defect, not an optimization.

A useful experimental design separates the mechanisms before comparing outcomes.

| Proposed explanation | Discriminating observation |
| --- | --- |
| More efficient parsing | Same validated output; reduced work on cold and warm inputs |
| Reuse of decoded state | Improvement concentrated in runs with reusable state |
| Deferred processing | Initial latency falls; subsequent materialization carries additional cost |
| Different validation semantics | Implementations disagree on malformed or adversarial fixtures |

The comparison needs a definition of equivalent results. For a parser that definition includes more than the number of records produced. It may include error behavior, ordering guarantees, duplicate handling and the interpretation of unusual encodings. Otherwise the benchmark risks comparing two different contracts under the same name.

Even after correctness is established, the unit of repetition matters. A thousand iterations in one process are not equivalent to a thousand independent process starts. Shared allocator state, runtime compilation, operating-system caches and thermal conditions may induce dependence between observations. Kalibera and Jones's [work on rigorous benchmarking](https://doi.org/10.1145/2491894.2464160) addresses variability at multiple levels of experimental execution. Its implications extend beyond managed runtimes: uncertainty must be estimated at the level where it arises.

One possible design alternates implementation order across independent sessions, randomizes the input order within each session, distinguishes warmed and newly initialized state, and records both output equivalence and resource consumption. In a storage-backed workload, a cold process alone does not guarantee cold filesystem caches. The condition must be described in terms of what was actually controlled.

There is also a practical limit to the precision worth pursuing. If a migration requires a minimum improvement of twenty percent to justify the disruption, the experiment need not resolve a difference of a tenth of a percent. It needs enough precision to distinguish the viable decision from the nonviable one. This is a better allocation of engineering effort than collecting repetitions until a preferred statistic crosses a threshold.

## Where another repetition is worth having

The question of experimental independence has consequences for how engineering time is spent. Kalibera and Jones distinguish the cessation of obvious initialization effects from statistical independence in their [accepted manuscript of the 2013 benchmarking paper](https://kar.kent.ac.uk/33611/45/p63-kaliber.pdf), especially sections 6 and 11. A program may have finished loading its libraries and compiling its frequently executed methods while still exhibiting dependence between consecutive measurements. Their investigation of different benchmark sizes and platforms is a useful corrective to the idea that a universal warm-up count can settle this matter.

A simple model makes the practical distinction clearer. Imagine that an operation is repeated within independent process sessions. Each measurement contains a session-wide random offset and an additional variation specific to that invocation. Assume these two sources of variation are independent, have zero mean, and have standard deviations of eight and two milliseconds respectively. These are chosen parameters, not observed timings. For equally sized sessions, the variance of the overall mean is:

`64 / S + 4 / (S × R)`

Here S denotes the number of independent sessions and R the number of invocations in each. This follows because every invocation within a session shares the same session offset; averaging those invocations does not remove that offset.

| Sessions | Invocations per session | Total invocations | Standard error of the mean |
| --- | --- | --- | --- |
| 1 | 100 | 100 | 8.00 ms |
| 4 | 25 | 100 | 4.00 ms |
| 10 | 10 | 100 | 2.54 ms |
| 20 | 5 | 100 | 1.80 ms |

The total work counted as invocations is identical, but the information acquired is not. If the experiment instead treated all one hundred observations as independent, it would assign a standard error of about 0.82 milliseconds to every row. In the first case it would understate the model's uncertainty almost tenfold. Furthermore, a single session offers no direct estimate of the variation between sessions; the value in the table is calculated from the assumed population parameters.

Independent sessions are not free. Starting a fresh process may incur considerable initialization cost, and an experiment that studies interactive steady-state behavior should not quietly replace its target with startup latency. Conversely, discarding startup measurements would be inappropriate for a command-line utility whose typical use consists of a single short invocation. The experiment must first identify what its result is intended to describe, then allocate repetitions to the relevant sources of uncertainty.

The same reasoning extends to deployment environments. Repeating a test in twenty processes on one machine tells us more about process-level variation than one process does. It does not establish how the implementation behaves across processor generations, kernel versions or independently built binaries. To investigate those differences, they must become part of the experimental design. The merit of a benchmark is not the sheer number of observations it accumulates, but the range of plausible explanations those observations can distinguish.

## The median can hide the user

The original attraction of a benchmark average is understandable. A single number is easy to compare. But the distribution of the work may determine whether a change is useful.

Consider one hundred hypothetical requests. Ninety-nine complete in 10 milliseconds; one completes in 2,000 milliseconds. The median is 10 milliseconds, and the arithmetic mean is 29.9 milliseconds. With the nearest-rank convention the 99th percentile is also 10 milliseconds; the maximum is 2,000 milliseconds. Other quantile estimators can produce different values for the 99th percentile at this sample size.

Now consider a second implementation in which all one hundred requests finish in 30 milliseconds. Its median is worse and its mean is slightly worse, but it eliminates the two-second stall in the constructed workload. The choice between the implementations depends on whether the application values typical responsiveness, predictable response, aggregate work or a hard deadline.

A further distinction emerges when one user operation requires many component requests. If each request independently has a one percent chance of encountering a long delay, the probability that at least one of one hundred requests encounters that delay is:

`1 − 0.99^100 ≈ 63.4%`

If all the component requests must finish before the user sees a result, a rare component event can become a common user experience. This is a simple probability model, not a measured service distribution. Correlations between requests, shared resources, timeouts, retries and partial results can change the actual probability substantially.

Dean and Barroso examine the architectural importance of latency tails in [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/). The implication for experimental design is that measurement boundaries should follow the operation whose quality is being evaluated. An efficient internal function is not necessarily an efficient interaction.

A benchmark which initially appears disappointing may reveal a much more valuable improvement than the intended one: reduced variability, fewer severe stalls, or a better bound on resource consumption. Such conclusions should come from the observed distribution and the relevant contract, not from choosing a new headline metric simply because the original metric failed to improve.

## Exploration is not confirmation

Experiments often generate questions that were not anticipated when the work began. That is a strength of empirical investigation. A trace may reveal an unexpected allocation pattern or a surprising dependence on document structure. A histogram may expose two distinct populations of latency. In historical research, an overlooked document may change the interpretation of a chronology.

The difficulty begins when a pattern discovered in the observations is subsequently presented as if the same observations had independently tested a prediction about that pattern.

Nosek and colleagues discuss the distinction in their [2018 paper on preregistration](https://doi.org/10.1073/pnas.1708274114). Specifying an analysis in advance can help preserve the difference between prediction and retrospective explanation. This does not mean that exploration should be suppressed or that every investigation must follow an immutable protocol.

An engineering investigation can keep a simple distinction between the initial performance claim, changes made after inspecting results, and tests on new inputs. Suppose that a parser improves only for documents with deeply nested arrays. That observation can motivate an explanation involving allocation or traversal. A new collection of documents designed to vary nesting depth independently of size can test that explanation. The discovery dataset has done useful work; the second collection does different work.

There are limits to rigid advance planning. Instrumentation defects must be corrected, invalid test inputs replaced, and ambiguous requirements clarified. A protocol that cannot change when an assumption is found to be false is not necessarily rigorous. The essential requirement is that the change remains visible and that the strength of the resulting inference reflects the evidence actually obtained.

The distinction has an institutional dimension. If a team celebrates only the final passing benchmark, it creates an incentive to discard the evidence explaining earlier failures. Preserving those observations is useful because the next engineer may encounter the same conditions after a change in workload, dependency or deployment environment.

## The experiment after the experiment

A difficulty with the distinction between exploration and confirmation is that information does not disappear merely because a new analysis begins. The later sections of Nosek and colleagues' [paper, particularly Challenges 3 and 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC5856500/), consider research conducted on already collected observations and the use of a withheld part of a dataset. The relevant question is whether the decisions defining a test could have been influenced by knowledge of its eventual result.

In engineering, the problem often arises in the selection of test inputs. A corpus may have been divided into a development collection and a validation collection. During successive iterations, engineers inspect the validation failures, adjust an algorithm and run it again. The separation between the two collections remains physically intact, but its evidential meaning has changed. Information from the validation collection now influences the implementation. A passing run is useful evidence of conformance to those particular inputs, not an independent estimate of performance on unfamiliar ones.

It is perfectly reasonable to convert a troublesome input into a permanent regression fixture. The mistake would be to continue counting that input as a previously unseen test. Its value has changed: it now protects the implementation against a known error. A separate collection, acquired or withheld under a defined procedure, can investigate whether the correction extends to cases the development process did not encounter.

The following is one possible way to separate the evidence in a performance investigation. It assumes no particular implementation or measured result.

| Evidence collection | What can legitimately change after inspecting it? | What the result establishes |
| --- | --- | --- |
| Development corpus | Algorithm, instrumentation and proposed explanation | Candidate mechanisms and discovered defects |
| Regression corpus | Corrections to known defects; additions of reproducing cases | Continued conformance to specified examples |
| Withheld evaluation corpus | Subsequent hypotheses, not the implementation being evaluated | Performance of the fixed candidate on the selected unseen inputs |
| Independent operational observations | Future implementation and evaluation plans | Behavior under the conditions actually observed |

Even a withheld corpus can be misleading. If its documents share templates or generated structures with the development corpus, the apparent independence may be largely nominal. Holding out individual records is not the same as holding out a family of inputs. For a service with strong seasonal changes, it may be more informative to reserve a later period than a random sample from an earlier one. The unit of separation should correspond to the generalization being claimed.

There is a similar difficulty in deciding when to stop an experiment. An engineer who computes a conventional confidence interval after every batch and stops as soon as a desired result appears cannot generally interpret the final interval as if the sample size had been fixed in advance. A planned stopping rule with an appropriate inference method, or an independent confirmation after exploration, addresses a different question from simply continuing until the number looks persuasive.

The practical lesson is not that ordinary development should become a succession of formally registered trials. Most changes are evaluated against explicit correctness requirements, and a known failing fixture can be sufficient to demonstrate a defect. But a general claim about comparative performance on unseen workloads carries a greater evidential burden than a claim about a particular corrected case. The procedure should distinguish those claims rather than making both depend on the same favorable benchmark.

## What another investigator needs

Re-running an analysis and independently repeating an investigation are separate achievements. The [National Academies' 2019 report on reproducibility and replicability](https://www.nationalacademies.org/read/25303/chapter/3) distinguishes computational reproduction using existing materials from replication using newly collected data. Agreement across different contexts is a further question.

In software, a deterministic fixture and its expected output can make an exact calculation reproducible. They cannot establish that the fixture represents a production distribution. An independent run on another machine may test portability; it may not test whether the input corpus was representative. A production observation may reveal an operational effect without identifying its cause.

A durable evidence record should therefore preserve the claim, input conditions, version of the implementation, method of measurement, exclusions and the results that would contradict the claim. It should also preserve enough information to identify what was not measured. This is especially valuable when confidentiality prevents releasing the original input data. A synthetic fixture can expose the mechanism without revealing customer records, but its relationship to the original workload must remain explicit.

In public reasoning the corresponding distinction is between an observed change and the intervention to which it is attributed. An indicator moving after a policy decision can be consistent with that decision having an effect, but the relevant causal comparison concerns what would have happened without it. Historical evidence, observational studies and comparisons between institutions can contribute to that judgment even when controlled experiments are unavailable. Their value depends on the plausibility of the alternative explanations and the quality of the comparisons, not on pretending that history was a laboratory experiment.

Michelson and Morley's experiment and the OPERA anomaly illustrate opposite sides of a common problem. In the first, a predicted effect remained elusive despite an instrument designed to detect it. In the second, an unexpected effect appeared until scrutiny of the measurement chain and independent observations changed the interpretation. Neither story is adequately described as a victory of skepticism over belief. Both involved the patient construction of observations capable of separating competing accounts.

A useful experiment is not necessarily one that confirms the proposed explanation. It is one that leaves fewer serious explanations standing than before. The most expensive failure in research or engineering is not an unsuccessful experiment. It is an experiment whose apparent success teaches us nothing about why it succeeded.
