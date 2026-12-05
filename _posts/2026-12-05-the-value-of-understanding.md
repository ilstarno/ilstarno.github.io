---
layout: post
title: "The value of understanding"
description: "What changes when producing software becomes easier than evaluating it?"
category: personal
topic: "Technology"
archive_order: 37
---

A compiler offers a useful distinction between a program that is grammatically acceptable and a program that does what its author intended. The first property is largely mechanical. The second depends on a description of the world outside the program. A perfectly typed application can calculate the wrong tax, assign the wrong employee to a shift or authorize a payment that should have been refused.

The distinction becomes more important when machines produce code. The scarce resource shifts from the ability to express an implementation toward the ability to specify and evaluate one.

## What an abstraction conceals

Consider a payment request that times out. The application knows that it has not received a response; it does not know whether the payment occurred. Retrying may be correct, or it may charge the customer twice. No amount of syntactic fluency resolves the ambiguity. The solution requires a protocol that gives repeated requests a stable identity and allows their outcome to be reconciled.

Understanding this problem changes the questions asked of a library. Instead of asking whether it supports retries, one asks what a retry means, how long its identity remains valid, and which failures can be distinguished.

This is not an argument for implementing everything independently. Libraries are valuable precisely because other people have invested in understanding problems that recur. The useful skill is identifying the assumptions on which their guarantees depend.

## Education after automatic code generation

An educational exercise that asks a student to implement a sorting algorithm is not valuable because the world lacks sorting algorithms. Its value lies in discovering invariants, the consequences of input distribution and the difference between a plausible result and a correct one.

A student who delegates the exercise entirely may obtain a correct answer without acquiring the ability the exercise was designed to develop. Conversely, a student who uses an assistant to generate counterexamples or compare implementations can learn something difficult to obtain from a static textbook.

The distinction is the purpose of the activity. If the purpose is production, delegation can be efficient. If the purpose is learning, delegation must preserve the intellectual work that matters.

## The cost of evaluation

Generating ten alternatives is useful only when there is a way to choose among them. An organization that increases its production of code without improving testing, review and operational feedback may simply increase its inventory of unexamined decisions.

The most valuable engineering tools may therefore be those that improve the ability to reject bad answers: executable specifications, independent verifiers, small experiments, traces and carefully designed tests.

There is an attractive possibility here. Automation could free people from repetitive implementation and allow more attention to the actual problems. But this outcome is not automatic. It depends on treating understanding as a goal rather than an incidental consequence of writing code.

Further reading: [Dijkstra, The Humble Programmer](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html).
