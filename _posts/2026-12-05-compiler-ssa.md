---
layout: post
title: "Why compilers turn programs into SSA"
description: "How static single assignment exposes data dependencies and enables optimization."
category: personal
topic: "Compilers"
archive_order: 61
---

A compiler cannot safely replace an expression simply because a similar expression appears earlier in the source. It must establish that the values reaching the expression are equivalent. Static single assignment (SSA) makes this question more explicit by assigning each intermediate variable exactly once.

Consider a conditional that assigns x either 10 or 20, then returns x + 1. In SSA the two branches define x1 and x2. A phi instruction at their join selects the value associated with the incoming control-flow edge.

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

## Dominance and correctness

A definition dominates a use if every path from the entry to that use passes through the definition, with special edge semantics for phi operands. This property makes many data-flow analyses simpler. SSA does not eliminate aliasing: a store through one pointer may affect a load through another. Memory dependence still requires analysis.

Constant propagation, dead-code elimination and common-subexpression elimination benefit from explicit def-use chains. However, an optimization must respect language semantics, including overflow rules, exceptions and observable memory effects.

## From representation to machine code

SSA is not a physical register allocation strategy. A processor has a finite register set. During lowering, phi nodes must be resolved into appropriate copies or equivalent operations, and register allocation may introduce spills. A transformation that reduces intermediate instruction count can still increase register pressure.

The interesting engineering question is not whether SSA is useful, but how a compiler preserves correctness while moving between representations with different constraints.

Sources: [LLVM Language Reference](https://llvm.org/docs/LangRef.html#phi-instruction); Cytron et al., Efficiently Computing Static Single Assignment Form and the Control Dependence Graph, ACM TOPLAS 13(4), 1991, [DOI](https://doi.org/10.1145/115372.115320).
