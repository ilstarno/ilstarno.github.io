---
layout: post
title: "Where the memory goes during local inference"
description: "A worked estimate of model weights and attention cache memory."
---

A quantized model that fits in memory is not necessarily a model that can run with a long context.

For a rough estimate, consider a hypothetical 27-billion-parameter model stored at four bits per parameter. The weights alone require 13.5 GB in decimal units, before quantization metadata, temporary buffers and runtime allocations.

The attention key/value cache is another allocation. For a conventional transformer with grouped-query attention, an approximate cache size for one sequence is:

```text
bytes = 2 * layers * tokens * kv_heads * head_dim * bytes_per_element
```

The factor of two accounts for keys and values. For a hypothetical architecture with 32 layers, 8 KV heads, head dimension 128 and a 16-bit cache, each token consumes 131,072 bytes. At 32,768 tokens that is 4 GiB. At 262,144 tokens it is 32 GiB.

These are illustrative calculations, not measurements of Commodo or a particular model. Architectures using sliding-window attention, compressed caches or different attention mechanisms can have substantially different requirements.

Memory bandwidth also matters. During autoregressive decoding, a dense model typically needs to access most of its weights for each generated token. If 13.5 GB must be read per token and effective bandwidth is 100 GB/s, the simplified bandwidth ceiling is about 7.4 tokens per second. Actual throughput depends on caching, batching, kernels, hardware and other overheads.

Prefill and decoding should be measured separately. Prefill processes the input sequence; decoding generates new tokens one step at a time. Optimizations that help one phase may do little for the other.

For [Commodo AI](/projects/commodo-ai/), these considerations motivate explicit memory planning and hardware-aware execution. A runtime should know what it can allocate before starting a job. Moving data to storage may make a workload fit, but it does not make storage equivalent to RAM.

I find these calculations useful because they establish a starting point for experiments. The next step is measuring actual allocations, bandwidth and output correctness on the target machine.
