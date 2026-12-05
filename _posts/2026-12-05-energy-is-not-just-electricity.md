---
layout: post
title: "Energy is not just electricity"
description: "Power, energy and the physical constraints behind digital infrastructure."
category: personal
topic: "Science"
archive_order: 45
---

The energy efficiency of a computer cannot be inferred from its power rating. This matters when evaluating local artificial intelligence, cloud infrastructure and the economics of hardware acquisition.

## Measure completed work

A device drawing 200 watts for five hours consumes one kilowatt-hour. A device drawing 1,000 watts for one hour consumes the same energy, despite imposing different demands on power delivery and cooling.

Suppose two computers perform the same calculation. One draws 100 watts for ten seconds; the other draws 200 watts for three seconds. Their energy consumption is 1,000 and 600 joules respectively. The higher-power machine uses 40% less energy for the completed calculation.

The result changes if the machines perform different work or if the faster implementation produces an unacceptable answer. For AI inference, energy per token is useful within a controlled comparison, but tokens from different models are not necessarily equivalent units of useful work.

## The cost of waiting

A local machine may remain powered on between requests. A shared installation may distribute its idle consumption across many users. Conversely, remote execution introduces network and supporting infrastructure requirements.

A fair comparison must define whether idle energy is included and how shared infrastructure is allocated. The boundary should correspond to the decision: buying a device, operating an existing device or purchasing remote computation.

## A measurement protocol

Run the same workload under a fixed quality requirement. Record wall-clock duration and energy at a defined measurement boundary. Separate model loading, computation and idle intervals. Repeat under different request frequencies.

The resulting comparison should include energy per completed task and the time required to complete it. Peak power remains relevant for infrastructure sizing, but it is not a substitute for either measure.

The most useful environmental and economic question is not whether a particular technology consumes electricity. It is how much useful work it delivers for the energy and infrastructure it requires.
