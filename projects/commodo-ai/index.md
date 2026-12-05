---
layout: default
title: Commodo AI
description: Local AI inference engine under active development.
---
# Commodo AI


## Development update

Commodo AI has reached a new locally reported milestone: running Qwen 3.8 27B and the Mini model from Machine Intelligence Labs (model naming to be confirmed) on consumer hardware. [Read the development update](/blog/commodo-consumer-device-models/).
Local inference on existing hardware, without sending data to an external service.

Commodo is a local inference engine written in Zig, used locally. Memory consumption, numerical correctness and model compatibility are ongoing areas of work.

[My introduction on LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7534788477641719808/)

## Research collection

Commodo brings together model storage, numerical reference operations, memory accounting, native execution and durable job evidence. The papers below examine these boundaries independently.

### [Parallel projection without reassociating floating-point sums](/blog/commodo-ordered-projection/)

Sharing weight rows across independent positions while retaining numerical order.

### [Tensor storage, bounded reads and execution contracts](/blog/commodo-bounded-tensors/)

Why model container compatibility is distinct from executable model compatibility.

### [Memory accounting for hybrid attention](/blog/commodo-hybrid-memory/)

Separating occupied cache rows, reserved capacity and repeated execution visits.

### [Preparing repeated inference work once](/blog/commodo-prepared-execution/)

A controlled experiment separating preparation from repeated arithmetic.

### [Durable computation and the last verified state](/blog/commodo-durable-evidence/)

Separating job evidence from disposable model execution state.

### [Numerical evidence for native masked generation](/blog/commodo-masked-generation/)

Bidirectional attention, checked text framing and reference comparisons.

## Research questions and experiments

### [The bandwidth cost of a generated token](/blog/commodo-bandwidth-budget/)

An analytical treatment of weight traffic and single-stream inference.

### [Storage capacity is not GPU residency](/blog/commodo-storage-residency/)

A cross-platform research framework for bounded weight paging.

### [Speculative decoding and committed state](/blog/commodo-speculation/)

Verification, rejection and the cost of speculative work.

### [Preparing model storage without changing tensor bytes](/blog/commodo-model-layout/)

An experimental aligned tensor layout and its verification boundary.

## Numerical kernels and memory research

### [When vector instructions preserve the scalar result](/blog/commodo-vector-kernels/)

Ordered quantized arithmetic and paired CPU latency measurements.

### [The identity of an attention checkpoint](/blog/commodo-cache-checkpoints/)

Exact prefix reuse and the separation of cache state from durable progress.

### [Physical memory, address space and device budgets](/blog/commodo-memory-pools/)

Why memory observations cannot be treated as interchangeable capacity.

## Repeated-layer architectures

### [Repeated layers and independent execution state](/blog/commodo-repeated-layers/)

A traversal model for shared-layer recurrent depth.

### [Learned state mixing in repeated-layer models](/blog/commodo-learned-controller/)

Low-rank controls, normalization and transactional numerical output.
