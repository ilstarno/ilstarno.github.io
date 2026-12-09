---
layout: post
title: "Energy is not just electricity"
description: "Power, energy and the physical constraints behind digital infrastructure."
category: personal
topic: "Science"
archive_order: 45
---

A computer can become more energy efficient while requiring a larger electrical connection. A building can become more efficient while consuming more electricity than it did the previous year. An application can reduce the number of joules needed to produce a token and nevertheless increase the energy required to finish a user's work. None of these statements is contradictory. The apparent paradox arises because each comparison has a different denominator.

Much of the public discussion of computing infrastructure begins with the amount of electricity consumed. This is a reasonable starting point for an electricity supplier, but it is an incomplete starting point for an engineer. Before choosing a processor, a deployment architecture or a location for a data centre, we need to understand the service being delivered and the constraints under which it is delivered. Energy, power, heat, material resources and time are related, but they do not describe the same problem.

There is a useful historical continuity here. Computer designers have long sought to reduce the time required for a calculation; electricity networks have long had to accommodate the simultaneous demands of their customers. The growth of machine learning has brought the two concerns together with unusual force. Decisions made inside an algorithm can have consequences outside a building, while restrictions at a building's electrical connection can determine which algorithms are economically practical.

## The quantity and the rate

The joule measures energy. The watt measures the rate at which energy is transferred: one joule per second, as described in the [NIST glossary](https://www.nist.gov/glossary-term/26261). A kilowatt-hour is an energy quantity equal to 3.6 million joules. It does not tell us how quickly that energy was used. A 200-watt device operating for five hours and a one-kilowatt device operating for one hour each consume one kilowatt-hour if the power remains constant.

For a changing electrical load, the relevant quantity is the integral of power over time. In a simple measurement made at regular intervals, the sum of each interval's average power multiplied by its duration approximates that integral. In contrast, the largest measured power within the period describes the peak encountered by the instrument at its sampling resolution. It may be important to the power delivery system, but it cannot substitute for the integral.

Consider two hypothetical computers performing the same calculation and passing the same correctness check. The first consumes an average of 100 watts for ten seconds; the second consumes 200 watts for three seconds. Their energy requirements are 1,000 and 600 joules. The second computer completes the work sooner and uses 40% less energy, while requiring twice the average power during its execution.

| Quantity | Computer A | Computer B |
| --- | ---: | ---: |
| Average execution power | 100 W | 200 W |
| Execution time | 10 s | 3 s |
| Execution energy | 1,000 J | 600 J |

This elementary calculation exposes a problem with the use of a hardware power rating as an argument about energy efficiency. Even if the rating happened to equal the actual power drawn during a particular job, it would still lack the duration. A thermal design specification describes a design condition for cooling, not the energy bill for a completed calculation. A measurement of accelerator power also leaves open the consumption of the rest of the machine.

A further distinction emerges when several jobs must finish concurrently. Ten instances of the second computer could complete ten calculations in three seconds, using 6,000 joules during execution but drawing an aggregate average of two kilowatts. Running those jobs sequentially on one computer would take thirty seconds, with the same execution energy under the simplified assumptions. The physical installation required by the two arrangements is different. Choosing between them requires knowledge of deadlines, the arrival process and how much idle energy each arrangement incurs.

## The significance of waiting

In 2007, Luiz André Barroso and Urs Hölzle argued for [energy-proportional computing](https://doi.org/10.1109/MC.2007.443). Their observation was that a server's energy behaviour at low utilization deserved greater attention than its behaviour at maximum load. A machine's power demand should ideally vary with the work it performs. The paper is especially interesting today because the problem it addressed predates the current generation of machine learning systems.

Idle consumption changes the meaning of efficiency. Suppose we have an existing workstation that consumes 40 watts while ready to accept a request and 100 watts while processing one. Compare it with a dedicated server that consumes 120 watts in readiness and 200 watts in execution. The workstation takes ten seconds per job, the server three seconds. Suppose each is kept available for a full hour, jobs are processed sequentially, and there is no other work. The numbers are hypothetical.

The workstation consumes 144,000 joules for an hour of readiness alone. Each job adds 600 joules above that baseline, because it replaces ten seconds of idle operation. The server starts from 432,000 joules and adds 240 joules per job. This formulation avoids counting the idle and active consumption of the same interval twice.

| Jobs per hour | Workstation, Wh | Dedicated server, Wh |
| ---: | ---: | ---: |
| 0 | 40 | 120 |
| 30 | 45 | 122 |
| 180 | 70 | 132 |
| 360 | 100 | 144 |

Even at the workstation's theoretical maximum of 360 jobs per hour, it uses less total energy over that hour. The faster server's lower incremental energy per task cannot compensate for its baseline within the range in which both machines can serve the same workload. Above that range, comparing them as though both could meet demand would be misleading. The system needs additional capacity or a relaxation of its deadline.

Now imagine the workstation already exists and would be powered on for unrelated work. An engineer choosing where to run an occasional additional calculation may reasonably focus on marginal consumption. An organization deciding whether to purchase a dedicated workstation for that calculation must account for the machine's entire contribution to the new service. These are different decisions. Assigning a share of an existing installation's baseline is a useful accounting exercise, but it is not automatically an estimate of the energy that would disappear if one workload were removed.

There is also a cost to making an idle machine sleep. Waking it takes time, and state may have to be reconstructed. A machine that unloads a large model after every request may consume more energy when users return frequently. A machine that keeps the model resident for hours may waste energy when requests rarely arrive. An inactivity timeout is therefore an engineering policy about the uncertain future, not merely a configuration preference.

## The shape of idle time

A daily average can conceal the very intervals in which an energy-saving policy has to operate. The [full 2007 paper by Barroso and Hölzle](https://www.gstatic.com/gumdrop/sustainability/33387.pdf), particularly pages 34–35, explains why spare capacity in a distributed service can be intentional. Replicated or partitioned data must remain accessible, and capacity must survive changes in demand and failures. Their utilization observations describe a historical fleet, not a representative sample of present-day inference installations.

Two years later, Meisner, Gold and Wenisch approached the problem from a different direction in [PowerNap: Eliminating Server Idle Power](https://users.ece.cmu.edu/~bgold/papers/meisner-asplos09.pdf). Their fine-grained traces (section 2.1, table 2) revealed short idle intervals that coarse utilization averages concealed. They investigated rapid transitions of the entire system into a low-power state. Their comparison with frequency scaling in section 3.2 depends on assumed transition times, component power behaviour and a queueing model. The trace-based energy estimates were simulations, not measurements of a fully implemented PowerNap server.

The two approaches invite a useful distinction. A machine whose power varies with the amount of work being done need not repeatedly suspend its service to save energy. A machine with an inexpensive low-power state may achieve a similar aggregate benefit, but only if it has opportunities to enter that state. The duration and distribution of inactivity matter independently of the proportion of time spent idle.

Consider a hypothetical service that does ten seconds of active work and has ten seconds of inactivity during an observation interval. It consumes 60 watts while waiting in readiness and 10 watts while asleep. Entering and leaving the sleep state together take two seconds, consuming an average of 100 watts during those transitions. Assume that a scheduler knows future release times exactly, can complete both transitions within a sufficiently long gap and never delays active work. For a gap of length t seconds, keeping the machine ready requires 60t joules. Sleeping requires 200 + 10(t − 2) joules, provided t is at least two seconds. The latter becomes preferable only when t exceeds 3.6 seconds.

| Distribution of ten idle seconds | Optimal sleep cycles under these assumptions | Energy spent outside active work |
| --- | ---: | ---: |
| One gap of ten seconds | 1 | 280 J |
| Two gaps of five seconds each | 2 | 460 J |
| Ten gaps of one second each | 0 | 600 J |

The service performs the same amount of active work in each arrangement, and its active energy is excluded from all three totals. The differences arise entirely from the number and length of the gaps. These are constructed schedules and calculated quantities, not historical measurements or predictions for a particular machine.

Exact knowledge of the next arrival is an optimistic assumption. A reactive service may discover that work is available only after the machine has fallen asleep. In that case, the wake-up interval enters the response time, even if the transition saves energy. A timeout can protect against repeatedly sleeping during very short gaps, but it also consumes some of the longer gap before any saving begins. The appropriate comparison includes delayed requests as well as energy.

This gives application designers a responsibility that cannot be delegated entirely to hardware. Deferrable maintenance can sometimes be grouped into fewer intervals, while essential health checks and recovery duties must retain their guarantees. It would be a mistake to remove a required check merely to increase sleep duration. The interesting objective is to preserve the service's obligations while arranging discretionary work so that the equipment can actually exploit periods of inactivity.

## Computation is not only arithmetic

The number of operations required by an algorithm is valuable information, yet it does not establish how much electrical energy the machine will consume. Data has to move between storage, main memory, caches and processing units. Synchronization can keep one component waiting for another. A program can expend considerable time preparing a calculation that the arithmetic units themselves complete quickly.

The distinction becomes visible in the research behind [FlashAttention](https://proceedings.neurips.cc/paper/2022/hash/67d57c32e20fd0a7a302cb81d36e40d5-Abstract-Conference.html), published by Tri Dao and colleagues in 2022. Their exact attention algorithm reorganizes the computation to reduce traffic between levels of accelerator memory. Its contribution is not simply to remove arithmetic operations. It changes when intermediate data is produced, where it resides and how often it must be transferred. The authors' performance observations belong to their particular experimental systems; they do not supply a universal energy saving for every implementation.

The distinction is clearer in the [conference paper itself](https://proceedings.neurips.cc/paper_files/paper/2022/file/67d57c32e20fd0a7a302cb81d36e40d5-Paper-Conference.pdf), particularly the algorithm and analysis in sections 3.1 and 3.2. In its training implementation, the authors retain compact normalization information and reconstruct quantities needed during differentiation rather than preserving the entire intermediate attention matrix in device memory. The operation count for dense attention remains quadratic in sequence length; the improvement concerns how the computation is organized and what must be retained or transferred. Exactness in this mathematical sense does not imply identical floating-point rounding under every implementation.

To see why storage and traffic must be distinguished, consider a single dense attention head and a hypothetical implementation that explicitly stores one score for every ordered pair of input positions. With two bytes per score, the size of this one intermediate array is as follows.

| Input positions | Entries in score array | Storage for one array |
| ---: | ---: | ---: |
| 1,024 | 1,048,576 | 2 MiB |
| 4,096 | 16,777,216 | 32 MiB |
| 16,384 | 268,435,456 | 512 MiB |

These are calculated array sizes, not measurements of accelerator memory use or total model requirements. A tiled computation need not materialize that full array; it still needs its inputs, outputs and working state. Moreover, a block of data may be transferred repeatedly even when the peak storage requirement is small. Counting allocated bytes alone therefore misses the cost of moving them.

An engineer evaluating the resulting energy saving must measure both runtime and power. Recomputing an intermediate rather than retrieving it can be favourable even when arithmetic increases, but a particular device might have a different balance between memory bandwidth and arithmetic throughput. An implementation might also reserve more memory than its algorithm actually needs. An asymptotic bound is a useful guide to what becomes expensive as an input grows, not a measurement of the electricity consumed at a chosen input size.

The general lesson extends to databases, document processing and optimization algorithms. An implementation that streams a sequence through memory once can have very different resource requirements from one that repeatedly reconstructs the same sequence. A cache can remove expensive computations but also increase memory occupancy and keep additional hardware active. Compressing a representation may save traffic while requiring more arithmetic. Whether that exchange is favourable depends on the machine and the workload.

It is tempting to infer the energy implications of each technique from its name. In practice, the relevant question is which constraint the technique removes. If an application is limited by memory traffic, purchasing more arithmetic capacity may deliver little benefit. If a reduction in memory precision introduces errors that cause the application to repeat work, the apparent saving may be lost elsewhere. The effect has to be investigated across the complete execution path.

## What counts as completed work?

An inference service can be described by its tokens per second, its energy per token and the delay before the first token reaches a user. Each is informative within an appropriate comparison. None determines whether the user's task was accomplished.

A token is a unit of representation determined by a tokenizer. The same passage can be represented by different numbers of tokens by different systems. Two answers of equal token length can differ substantially in usefulness. A short request may trigger a lengthy internal computation or additional calls to other systems. Some workloads can be evaluated automatically, while others require human judgement. Treating every produced token as a unit of equivalent economic or scientific output obscures these differences.

Alexandra Sasha Luccioni, Yacine Jernite and Emma Strubell examined the inference energy of different classes of machine learning systems in their [2024 FAccT paper](https://doi.org/10.1145/3630106.3658542). Their comparisons provide a concrete reason to consider specialized systems rather than assuming that a general generative model is always the appropriate tool. The findings are about the models, tasks and experimental conditions studied. They cannot establish the correct choice for a new application without examining its quality requirements.

The [revised manuscript of that study](https://arxiv.org/html/2311.16863v3) makes the experimental boundary especially relevant. Section 3.2 describes repeated, sequential inference rather than batched requests, using one active accelerator on a node containing eight; the other accelerators' idle consumption was included in the reported energy estimates. Section 4.2.1 also discusses the difficulty of comparing accuracy when one system selects a label and another generates text. These conditions matter when applying the findings to a different service.

A production service with enough simultaneous requests might distribute its baseline consumption across a larger number of useful results. A classification system with sparse demand might instead benefit from equipment that can sleep between requests. Neither deployment condition invalidates the original comparison, but neither can be inferred from it.

The design problem is particularly interesting when most requests are routine and a minority need a more capable system. Suppose a first stage recognizes routine inputs and routes uncertain ones to a second model. The evaluation should include the first stage on every request, the second stage on the routed subset, and the consequences of requests sent to the wrong destination. Merely reducing the proportion sent to the second model is not a reliable success criterion: a router that rejects every difficult request may look extraordinarily efficient. A more useful comparison holds the delivered service and its error tolerance fixed, then asks whether the combined system actually reduces consumption over the expected distribution of work.

Take a hypothetical document-classification service. Method A requires 20 joules per attempt and correctly processes 80 of 100 documents. Method B requires 30 joules per attempt and correctly processes 98 of the same 100 documents. Their direct consumption per correct result is 25 and approximately 30.6 joules. On that measure A is preferable, although it leaves eighteen more documents incorrectly classified.

Suppose a separate verification stage detects every error and a correction process consumes 100 joules per failed case. The energy required to produce 100 correct classifications is then 4,000 joules with A and 3,200 with B, excluding any common verification overhead. The preferred method reverses.

| Quantity | Method A | Method B |
| --- | ---: | ---: |
| Initial energy for 100 attempts | 2,000 J | 3,000 J |
| Incorrect initial results | 20 | 2 |
| Correction energy | 2,000 J | 200 J |
| Total after correction | 4,000 J | 3,200 J |

These assumptions are deliberately transparent. Real systems do not have perfect error detection, correction costs vary, and an undetected error can have consequences that cannot sensibly be expressed in joules. The point is that the energy required for the delivered service includes more than the first attempt. The same issue arises when a generated program fails its tests, an optimization run violates a hard constraint or a document must be regenerated because the output no longer preserves its content.

This is also why throughput needs a quality condition. A system may achieve impressive throughput by omitting work required for a valid result. A service that queues requests beyond a user's deadline may perform well in a laboratory batch measurement while providing poor service in production. Energy comparisons should therefore specify the acceptance condition and latency objective before the experiment begins.

## From a machine to a building

Nearly all the electrical energy consumed by a running computer ultimately appears as heat in its surroundings, with some energy leaving through other paths such as signals or being temporarily stored. The installation has to maintain acceptable operating conditions. Moving heat from a processor to the air or liquid immediately around it is only the first stage. Heat must then be transported and released, or recovered for another useful purpose.

Power usage effectiveness, or PUE, is a useful measure at the building boundary. The European Union's [Delegated Regulation 2024/1364](https://eur-lex.europa.eu/eli/reg_del/2024/1364/oj) specifies measurement boundaries in Annex II and defines the ratio of total facility energy to information technology equipment energy in Annex III. It also treats water consumption and energy reuse as distinct indicators.

Consider a facility with a PUE of 1.2 and 100 kWh of equipment consumption. Under those assumptions, its total facility consumption is 120 kWh. A different facility with a PUE of 1.5 and 70 kWh of equipment consumption uses 105 kWh. The first has the better PUE, while the second uses less energy over the comparison period. Whether the latter is more efficient depends in turn on what the installations delivered.

Improving the ratio is a legitimate objective, but it does not make the numerator irrelevant. Nor should an annual facility-level ratio be treated as a precise conversion factor for a brief measurement on an individual machine. Some facility overhead remains fixed over a range of loads; other components depend on ambient conditions or the concentration of heat. Multiplying the energy of a short calculation by an annual average may be a reasonable allocation for a report, but it does not necessarily estimate the consequences of adding that calculation.

Heat recovery poses a similar accounting challenge. A building might deliver warm water to a neighbouring consumer that would otherwise heat it using another source. That could be valuable. Its value depends on temperature, delivery infrastructure, seasonal demand and what heating system is displaced. A recovered unit of heat is not automatically equivalent to a unit of electricity. It may be of little practical use when there is no suitable recipient.

## The difference between local and remote execution

Local computation has attractive characteristics: the absence of a wide-area dependency for many tasks, the possibility of retaining data on the device, and the use of equipment that may already be present. Shared infrastructure has different advantages: consolidation of irregular demand, access to specialized hardware and the ability to distribute some overhead across a large number of tasks.

Neither arrangement has a predetermined energy advantage. A rarely used dedicated server can be less economical in energy terms than a shared installation. A local device that performs a small calculation without keeping additional equipment active may be more efficient than transferring the data and allocating a remote process. But a remote system might finish a difficult job quickly enough to outweigh the transfer and facility overhead. The decision requires a boundary that includes both ends of the service.

There are practical limits to the information an application developer can obtain. Measuring the power delivered to a workstation at the wall is relatively straightforward. Measuring the incremental electricity consumption of an isolated request in a shared facility is not. Several customers' workloads may share a processor, and the provider may report only aggregate data. It is important to distinguish a measured quantity from an allocation based on assumptions.

A laptop introduces a further measurement complication. When connected to a power supply, it may charge or discharge its battery during the measurement period. The wall reading can therefore include energy stored for later use or omit energy drawn from storage. Measurements comparing alternative implementations should control the battery state, display settings and peripheral loads, or use an appropriate battery-side method. The object of comparison is the change attributable to the service, not incidental differences in the test environment.

## Energy and environmental consequences

Electricity is not a uniform environmental quantity. Two equal amounts of electrical energy supplied at different times or locations can have different associated emissions. Average grid emissions can describe the electricity mix attributed to consumption, while a marginal emissions estimate attempts to describe the change associated with an additional increment of demand. The answers depend on the accounting objective and on the quality of the underlying data.

The [Software Carbon Intensity specification](https://sci.greensoftware.foundation/) distinguishes operational and embodied emissions and expresses their sum relative to a specified functional unit. This makes an important boundary visible: replacing existing hardware to save electricity creates a manufacturing consequence that is absent from a comparison of operating power alone.

A replacement can be environmentally beneficial, particularly when it will serve a sustained workload for a long period. The decision can change if existing equipment is lightly used or near the end of the service's life. There is no universal replacement interval that follows from the efficiency of a new processor. The relevant comparison includes the equipment that would otherwise be manufactured, the expected utilization, the source of electricity and the treatment of the displaced machine.

Nor does an annual purchase of renewable electricity establish the physical supply conditions of every hour. Contractual accounting and the operation of the network answer different questions. The [GHG Protocol Scope 2 Guidance](https://ghgprotocol.org/scope-2-guidance) describes how purchased energy is accounted for in corporate emissions inventories. A scheduling decision instead needs information relevant to the hours and places in which the additional work can actually be performed.

## Efficiency at the scale of an electricity system

In its April 2026 [Key Questions on Energy and AI](https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary), the International Energy Agency estimated global data-centre electricity consumption at 485 TWh in 2025 and projected roughly 950 TWh in 2030 in its central outlook. The former is an estimate; the latter is conditional on future developments. Neither number is a measurement of artificial intelligence alone. The same report emphasizes the expansion of computationally demanding applications alongside improvements in task-level efficiency.

These trends are compatible. If energy per task falls by half and the number of equivalent tasks triples, aggregate energy rises by 50%. If the nature of the tasks changes, even that simple relationship needs a different weighting. A service that once performed occasional classification might later undertake extensive generation and repeated evaluation. The electricity system sees the total result of those changes, not the improvement in a selected benchmark.

This creates a distinction between a resource-efficiency achievement and a reduction in environmental burden. The former is a technical accomplishment worth preserving. The latter requires attention to the total scale and purpose of activity. An inexpensive calculation can make possible valuable scientific work that would previously have been impractical; it can also encourage the repeated performance of work with little value. Aggregate growth by itself does not determine which of these occurred.

A further constraint arises from the geographical concentration of demand. An annual energy quantity divided by the hours of a year gives average power; it does not specify the maximum load, the variation within each day or the location of the connection. A network can supply ample electricity nationally while lacking capacity at a particular substation. The IEA's discussion of infrastructure bottlenecks is therefore not reducible to the availability of annual generation. Computing is part of a physical system whose components are built on different timescales.

For work that can tolerate delay, scheduling can sometimes be an alternative to constructing more peak capacity. The same freedom does not exist for every interactive request or critical service. Engineers can make that distinction explicit by separating jobs with flexible deadlines from jobs that must be served immediately.

## How to measure a service

A meaningful energy experiment starts with a defined decision. For two software implementations running on the same machine, the appropriate boundary might be the electricity entering the entire device. For a comparison of deployment locations, it must be wider. For a hardware replacement decision, embodied impacts and expected useful life become relevant. The measurement protocol used by [MLPerf Inference](https://mlcommons.org/benchmarks/inference-datacenter/) illustrates the importance of whole-system wall measurements associated with specific benchmark scenarios rather than relying on component ratings.

For an application-specific comparison, I would use the following structure.

1. Define a representative workload, including its input-size distribution and the conditions for a valid result. Establish the deadline or response-time objective. Keep the same acceptance criteria across alternatives.
2. Specify the hardware, software versions, precision settings and measurement boundary. Record the instrument's resolution and accuracy. If a battery or external storage system participates in the test, account for it.
3. Measure the idle baseline separately. Then measure cold startup, steady operation and the full interval during which the service remains ready. Report whether shared overhead is allocated or directly observed.
4. Repeat the workload at different arrival rates and concurrency levels. Include both ordinary and unusually demanding inputs. Do not discard unsuccessful runs when calculating the energy needed to deliver accepted results.
5. Report total consumption, completed and accepted work, latency and the observed power distribution together. State any uncertainty, including unavailable measurements and quantities derived from assumptions rather than instruments.

A laboratory measurement should not be inflated into a claim about an entire deployment. Conversely, an inability to measure every upstream contribution does not render local measurements worthless. A well-defined partial result can be used to improve one component while leaving the wider environmental assessment open.

The purpose of this method is not to award a permanent efficiency ranking to machines or architectures. It is to identify what would change if a particular engineering decision were made. A system can be excellent for continuous work and unsuitable for occasional requests. A storage optimization can improve one workload while increasing another's latency. Those distinctions are precisely what a good experiment ought to reveal.

The greatest opportunity is often to reconsider the work itself. Before buying a larger machine, determine whether the same valid result requires the entire calculation. Before optimizing a model, determine whether the task requires that model at all. Before moving a service to another location, distinguish the resources actually saved from those merely moved to an installation outside the measurement boundary.

The importance of energy is not diminished by these qualifications. It becomes more concrete. We can ask not only how much electricity a machine consumes, but what useful service the energy produces, when the service is required, which physical resources must remain available to deliver it, and which consequences a different design would avoid. Those are questions that can guide engineering rather than simply describe its footprint.
