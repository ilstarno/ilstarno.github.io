---
layout: post
title: "Preparing model storage without changing tensor bytes"
description: "An experimental aligned tensor layout and its verification boundary."
archive_order: 24
---

## The storage question

An engine-specific model layout can move directory resolution and alignment work into file preparation. The useful question is whether it improves loading or execution while preserving the original checkpoint and precision. GGUF and SafeTensors remain direct input formats.

The documented one-tensor experiment stores a vocabulary projection with 512 rows and 128 columns in Q8_0. Each block of 32 values occupies 34 bytes, so the payload is 512 × 4 × 34 = 69,632 bytes. The payload begins at file offset 4096. This is a file offset, not a virtual address or a direct-DMA guarantee.

## Verification evidence

The experimental reader validates source and tensor digests, shape, encoding, padding and exact extent. The CPU probe checks the bytes used in computation and rechecks the held file before publishing results.

| Recorded comparison | Result |
|---|---|
| Encoded tensor bytes | Preserved |
| Projection scores across three inputs | 1,536 bit-identical scores |
| Independent NumPy comparison | Same scores |
| Malformed or corrupted files | 19 rejected |

The documented late-change tests leave caller output unchanged. These are project-reported correctness results for one tensor, not a complete model-format benchmark.

## Layout choices

A versioned header and bounded directory can describe architecture, shapes, encodings, byte ranges and source identity. Grouping weights in execution order or aligning payloads may improve locality, but should be retained only after measurement. Process addresses and driver handles do not belong in a portable file.

Compare preparation cost, file size, cold and warm load time, time to first token and peak memory separately. Require tokenization, logits and committed state parity before interpreting speed differences.

## References

- [GGUF specification](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md)
- [SafeTensors](https://github.com/huggingface/safetensors)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-model-layout.svg" alt="Header / directory; Zero padding; Offset 4096; 69,632 byte payload" width="720" height="125"><figcaption>An experimental aligned tensor layout and its verification boundary.</figcaption></figure>

[Commodo AI research collection](/projects/commodo-ai/).
