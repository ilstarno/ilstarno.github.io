---
layout: post
title: "Tensor storage, bounded reads and execution contracts"
description: "Why model container compatibility is distinct from executable model compatibility."
archive_order: 16
---

## A model file is not an executor

A container describes stored tensors. An executor also needs architecture geometry, tensor roles, numerical encodings and tokenizer semantics. Treating a readable header as proof of execution conflates these independent contracts.

Commodo inspects SafeTensors and GGUF directly, including explicit GGUF split sets and indexed SafeTensors shards. Its inspection paths validate ranges and stored-byte geometry without loading the complete weights. Packed row readers preserve the original encoding.

## A bounded working set

For a row of D elements stored in blocks of B elements and S bytes per block, the row payload is (D/B)S when D is divisible by B. The actual format may impose additional alignment and scale rules. A reader must validate those rules before calculating offsets.

For example, a Q4_0 block stores 32 values in 18 bytes. A row of 4096 values occupies 2304 bytes. A matrix with 4096 such rows occupies 9 MiB of packed payload. Reading one row at a time avoids requiring a second full unpacked matrix. It does not remove the cost of reading every row during a projection.

## Ownership across asynchronous work

A bounded read-ahead buffer may hold the current row and the next row. Once a consumer borrows a slot, the producer cannot recycle it until completion is confirmed. A timeout is not confirmation that a device has stopped reading. Shutdown must likewise wait for outstanding I/O before returning caller-owned storage.

The project records tests of these ownership boundaries, alongside packed CPU projection references for Q4_0, Q4_1, Q8_0 and IQ4_NL. Container support, a single tensor operation and complete model generation remain separate compatibility claims.

## References

- [GGUF format](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md)
- [SafeTensors format](https://github.com/huggingface/safetensors)


<figure class="technical-figure"><img src="/assets/diagrams/commodo-bounded-tensors.svg" alt="A slot remains owned by its consumer until completion." width="720" height="130"><figcaption>A slot remains owned by its consumer until completion.</figcaption></figure>

Related research: [Commodo AI](/projects/commodo-ai/).
