---
layout: post
title: "Why compilers turn programs into SSA"
description: "How static single assignment exposes data dependencies and enables optimization."
category: personal
topic: "Compilers"
archive_order: 61
---

The value of SSA is not that it makes intermediate code look tidy. It changes the cost of establishing why an optimization is legal. That distinction is important when designing a compiler: a representation should make the facts required by its consumers cheap to recover.

Consider two branches producing 10 and 20, followed by an addition of one.

```llvm
entry:
  br i1 %condition, label %left, label %right
left:
  br label %join
right:
  br label %join
join:
  %x = phi i32 [10, %left], [20, %right]
  %result = add i32 %x, 1
  ret i32 %result
```

The phi node exposes the dependency on the incoming control-flow edge. A transformation could move the addition into both predecessors, producing 11 and 21. That removes the addition at the join but may duplicate work in more complicated examples. Whether it is profitable depends on subsequent simplification and target costs.

## Representation is not proof of every property

SSA establishes unique definitions for values. Dominance constrains their uses. Neither establishes that two loads through different pointers return the same value. Memory aliasing and observable effects require separate reasoning.

This is why an intermediate representation needs a precise semantic contract. If an optimizer assumes overflow cannot occur, that assumption must follow from the language or explicit IR semantics, not from the convenience of the transformation.

## A useful experiment

Compile a branch-heavy function with and without a transformation that hoists or duplicates computations. Compare IR instruction count, generated machine instructions, register spills and execution time for different input distributions. A reduction in IR instructions is not sufficient evidence of improvement.

The broader design principle is to choose representations that expose invariants without hiding costs. SSA makes value dependencies explicit; lowering and register allocation reveal constraints that SSA deliberately abstracts away. A compiler must respect both.

Sources: [LLVM Language Reference](https://llvm.org/docs/LangRef.html#phi-instruction); Cytron et al., ACM TOPLAS 13(4), 1991, [DOI](https://doi.org/10.1145/115372.115320). The experiment is a proposed reproducible comparison, not a reported benchmark.
