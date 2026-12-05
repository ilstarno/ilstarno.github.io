---
layout: post
title: "When vector instructions preserve the scalar result"
description: "Ordered quantized arithmetic and paired CPU latency measurements."
archive_order: 25
---

## Arithmetic before speed

A vectorized multiplication need not imply a vectorized reduction. Commodo's single-row Q8_0 and IQ4_NL paths compute products in parallel and retain scalar addition in column order. IQ4_NL decodes the low nibbles before the high nibbles through its fixed nonlinear codebook. Scaling occurs in F32 and products in F64. The output is staged until the operation succeeds.

This separates the optimization of independent products from reassociation of a sum. A compiler-generated vector kernel is useful only if the declared numerical contract survives. The recorded native x86-64 build used eight-lane products and scalar additions without fused multiply-add.

## Recorded correctness

The project records 4,096,000 serialized Q8_0 logits matching the scalar build byte for byte. For the IQ4_NL fixture, 132,096 serialized logits matched across cache execution, replacement and restart. An independent reference matched 157,184 scores across full and shorter cache runs. These are fixture-specific comparisons.

## Paired latency experiment

The IQ4_NL experiment used Zig 0.17.1 ReleaseSafe on an AMD EPYC 9V74 Linux runner, alternating scalar and vector binaries for twenty rounds on one logical CPU. Both processes were warm and used the same small trained model and tokenizer, with 24 requested output tokens.

| Prompt | Scalar full reply (ms) | Vector full reply (ms) | Faster vector runs |
|---|---:|---:|---:|
| Short | 65.21 | 53.69 | 19/20 |
| Long | 202.96 | 163.31 | 19/20 |
| Unicode | 126.56 | 103.22 | 18/20 |

All 132 replies including warm-ups matched byte for byte. The median full-reply latency reductions are approximately 17.7%, 19.5% and 18.4%. These project-recorded measurements describe one small CPU fixture, not a 27B model or GPU performance.

## Experimental discipline

Compare scalar code, compiler-generated vectors and assembly under identical layout and precision. Inspect emitted instructions, test tails and unsupported feature paths, and measure the complete workload. A faster isolated instruction does not necessarily reduce end-to-end latency.

[GGML operation coverage](https://github.com/ggml-org/llama.cpp/blob/master/docs/ops.md) provides a useful example of backend-specific documentation.


[Commodo AI research collection](/projects/commodo-ai/).
