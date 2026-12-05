---
layout: post
title: "Why I want AI to run on my own machine"
description: "A retrospective on the motivation behind Commodo AI."
archive_order: 13
---

I use AI, but I also like understanding the software I depend on. Local inference is particularly interesting because it brings the limitations of the hardware back into the conversation.

Part of the inspiration for Commodo AI came from Salvatore Sanfilippo (antirez) and his work on local inference. I don't agree with every view he has expressed about Zig, but I appreciate the willingness to explore a problem directly.

I also respect Andrew Kelley and the Zig team's approach to AI-generated contributions. Using AI as a tool and expecting people to understand the code they contribute are not incompatible positions.

My goal with Commodo is fairly simple: I want useful AI to run on hardware I already own, with control over where my data goes. I am developing the engine in Zig and now use it on my own machine.

Memory is one of the problems I find most interesting. Model size, memory bandwidth and the amount of context a model needs all affect what a machine can realistically do. There is no point pretending those limits disappear because the implementation is written in a particular language.

Performance, memory consumption and model compatibility are central engineering concerns. I prefer to describe what actually works rather than publish a target as if it were a benchmark.

The project is also a reminder of why I enjoy engineering. There is always something more to understand.

<figure class="technical-figure">
  <img src="/assets/diagrams/commodo-ai-retrospective.svg" alt="Local inference execution" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. Admission accounts for device limits before computation begins.</figcaption>
</figure>

[More about Commodo AI](/projects/commodo-ai/)
