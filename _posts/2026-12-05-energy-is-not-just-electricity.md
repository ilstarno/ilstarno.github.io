---
layout: post
title: "Energy is not just electricity"
description: "Power, energy and the physical constraints behind digital infrastructure."
category: personal
topic: "Science"
archive_order: 45
---

A data center is often described by its electrical capacity. A model is described by its computational requirements. Neither description is sufficient to explain the cost of running a workload.

Power measures the rate at which energy is used. Energy measures the accumulated use over time. A device drawing 200 watts for five hours consumes one kilowatt-hour. A device drawing 1,000 watts for one hour consumes the same electrical energy, although its requirements for power delivery and cooling differ.

## The importance of completing the work

Suppose two computers perform the same calculation. One uses 100 watts for ten seconds; the other uses 200 watts for three seconds. The first consumes 1,000 joules and the second 600 joules, ignoring idle power and supporting equipment.

The more powerful computer is more energy efficient for this particular task. A comparison based only on instantaneous power would reach the opposite conclusion.

For AI inference, the relevant unit might be energy per useful generated token or per completed task. That choice requires care because tokens of different models are not necessarily equivalent, and a fast incorrect answer may be worthless.

## Infrastructure is a system

Computing equipment requires cooling, networking, storage and power conversion. A measurement taken at a processor does not describe the entire installation. At the other extreme, attributing all facility consumption to one workload may overstate its cost.

The boundary of a measurement should match the decision being made. A chip designer may need a component-level measurement. A business deciding where to run an application needs a broader one.

## Local and remote computing

A local computer can avoid some network transfers and infrastructure costs, but a large shared installation may operate equipment more efficiently through higher utilization. The result depends on workload size, idle time, hardware and the electricity supply.

There is no universal environmental answer to whether local or remote inference is better. There are measurable questions about specific workloads.

A useful discussion begins with units, system boundaries and completed work. Those details are less dramatic than broad claims about the energy consumption of AI, but they make the claims possible to evaluate.
