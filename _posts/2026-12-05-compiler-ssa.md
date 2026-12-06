---
layout: post
title: "Why compilers turn programs into SSA"
description: "How static single assignment exposes data dependencies and enables optimization."
category: personal
topic: "Compilers"
archive_order: 61
---

Two compiler transformations can produce almost identical intermediate code while making very different demands on the language's semantics. Consider a function that computes a value on either side of a conditional branch and returns the result. If each branch adds one to a different integer, the compiler can first select the integer and then perform a single addition. If each branch instead reads through a different pointer, selecting between two previously evaluated loads may be illegal: the pointer belonging to the unexecuted branch need not designate accessible memory.

Both cases can be expressed in static single assignment form. Both contain a join in the control-flow graph. What separates them is not the appearance of the graph but the obligations that must be discharged before its rearrangement is valid.

This distinction explains why SSA became so influential in compiler construction and why it cannot, by itself, provide a complete account of program behavior. The representation changes the cost of discovering facts about definitions and uses. It does not eliminate the need to reason about what an instruction means, when it executes, or which effects the surrounding program is entitled to observe.

## The expense of recovering a definition

Consider an imperative fragment with three assignments to the same variable:

```c
unsigned adjust(unsigned a, unsigned b, int c) {
    unsigned x = a;
    if (c)
        x = b;
    x = x + 1;
    return x;
}
```

The name x describes a storage-like abstraction in the source language. Its meaning depends on the position of the reader in the program and the path taken to reach that position. An analysis interested in the addition must determine which earlier assignments can reach it.

Traditional reaching-definition analysis solves this as a data-flow problem. For a basic block B, the incoming set is the union of the outgoing sets of its predecessors. The outgoing set consists of the definitions generated in B and the incoming definitions not killed by its assignments. In the presence of cycles the equations are iterated until the sets stabilize.

That formulation remains valuable. It also reveals an engineering cost: many transformations want to ask related questions about definitions, and each would benefit from a representation in which the answers are directly visible rather than repeatedly reconstructed from mutable names.

SSA changes the identity of a value. Instead of allowing several instructions to assign to the same IR name, it gives each definition a distinct name and explicitly represents the point at which different possible values converge.

A simplified LLVM function expresses the fragment as follows:

```llvm
define i32 @adjust(i32 %a, i32 %b, i1 %c) {
entry:
  br i1 %c, label %left, label %join
left:
  br label %join
join:
  %x = phi i32 [ %a, %entry ], [ %b, %left ]
  %result = add i32 %x, 1
  ret i32 %result
}
```

For this IR the condition is already a one-bit value; the source-language conversion from a C integer condition is omitted. The addition has ordinary modular integer semantics.

The phi instruction associates each incoming value with a predecessor. When the addition refers to x, the defining instruction is known immediately. To investigate the two possible origins, the analysis follows the operands of that definition. It is unnecessary to interpret x as a mutable location and reconstruct its history.

This is a shift from repeatedly solving a program-wide question to maintaining a representation that makes particular local questions inexpensive. It does not guarantee that all analyses become local. A value may depend on a large graph of other values, including cyclic dependencies introduced by loops. But the graph provides a more direct starting point for such investigations.

## Why dominance determines where values can be used

An SSA representation cannot be constructed merely by giving every assignment a different number. The numbers would identify definitions, but they would not establish that a definition executes before its use.

For a control-flow graph with a distinguished entry, a block D dominates a reachable block B when every path from entry to B passes through D. An ordinary instruction that defines a value must dominate the instructions using it, with instruction order also respected within a block. Phi operands are special: the use belongs to the incoming edge.

Consider the following original control-flow sketch:

```text
                   entry
                  /     \
          left: x1       right: x2
                  \     /
               join: x3 = phi(x1, x2)
                        |
                       use
```

Neither left nor right dominates join. Choosing x1 as an ordinary operand in join would leave the other path without a definition of that value. The phi, however, has a well-defined incoming operand on either edge and itself dominates the subsequent use.

The notion of a dominance frontier identifies the boundary at which a definition's guaranteed presence ceases. More precisely, a node Y is in the dominance frontier of X when X dominates at least one predecessor of Y but does not strictly dominate Y.

In the diamond above, join belongs to the dominance frontier of both branch blocks. In a loop, a header can also belong to a frontier associated with the loop. This is the reason phi placement must deal with cycles and cannot be treated solely as a search for source-language if statements.

Cytron, Ferrante, Rosen, Wegman and Zadeck's 1991 work gave practical algorithms based on dominance frontiers. Their contribution is significant in the history of optimizing compilers because the representation's usefulness depended on the feasibility of constructing it for real control-flow graphs, not just examples in a textbook.

A useful way to understand the construction is to separate phi placement from renaming. Definition sites initially identify where values can change. The iterated dominance frontier identifies candidate merge locations; a newly inserted phi can itself introduce another definition whose frontier must be examined. Renaming can then traverse the dominator tree with a stack of currently applicable definitions for each original variable.

The distinction matters for compilation cost. Introducing merges for variables whose values are never subsequently read creates unnecessary IR. Pruned SSA uses liveness information to avoid such merges. An implementation must balance the cost of collecting that information against the cost of carrying redundant definitions into later passes.

The paper's historical evidence concerns practical construction and typical representation size. It should not be read as a universal promise that every control-flow graph, every SSA variant and every analysis on top of it has linear cost. The graph and the queries made against it still determine the work.

## Static assignment is not dynamic immutability

A loop exposes a common misunderstanding of the name single assignment. The property describes the syntax of definitions in the IR, not how many times an instruction can execute.

```llvm
define i32 @sum(i32 %n) {
entry:
  br label %header
header:
  %i = phi i32 [ 0, %entry ], [ %next, %body ]
  %s = phi i32 [ 0, %entry ], [ %total, %body ]
  %continue = icmp ult i32 %i, %n
  br i1 %continue, label %body, label %exit
body:
  %total = add i32 %s, %i
  %next = add i32 %i, 1
  br label %header
exit:
  ret i32 %s
}
```

Each IR name has one static defining instruction. That instruction can execute on many iterations and produce different dynamic values. The header selects an initial state on entry and a subsequent state on the back edge.

The resulting cyclic dependence is useful to an optimizer. The increment of i and the recurrence for s are explicit. An induction-variable analysis can investigate how values evolve with iteration count without first recovering repeated assignments to source-level mutable variables.

It is equally important to understand where the abstraction ends. The sum is a 32-bit modular result. A transformation to a closed-form mathematical expression must preserve that arithmetic, including the treatment of intermediate overflow. An algebraic identity over unbounded integers is not automatically an identity over fixed-width expressions containing division or overflow assertions.

Thus a recurrence that is particularly convenient to discover in SSA may still be expensive to replace correctly. The representation helps isolate the mathematical problem. It does not solve it by naming the recurrence.

## An observed optimization, rather than an assumed one

A small experiment distinguishes the representational advantage from the transformation chosen by a real compiler.

The following input is complete:

```llvm
define i32 @same(i1 %c, i32 %a, i32 %b) {
entry:
  br i1 %c, label %left, label %right
left:
  %l = add i32 %a, 1
  br label %join
right:
  %r = add i32 %b, 1
  br label %join
join:
  %x = phi i32 [ %l, %left ], [ %r, %right ]
  ret i32 %x
}
```

Saving the input as ssa.ll and running the following command with Clang 17.0.0 on x86-64 Linux produces the relevant optimized body shown below. Target attributes and module metadata are omitted.

```sh
clang -O2 -S -emit-llvm ssa.ll -o optimized.ll
```

```llvm
entry:
  %x.v = select i1 %c, i32 %a, i32 %b
  %x = add i32 %x.v, 1
  ret i32 %x
```

This is observed compiler output, not a proposed benchmark or a claim about all compiler versions. For concrete inputs the mathematical equivalence follows directly: adding one to the chosen operand gives the same modular result as choosing between the two incremented operands.

The original function contains two static addition instructions, but only one executes on a given path. The optimized function contains one static addition instruction, also executed once. It would therefore be incorrect to conclude that the transformation halves the dynamic arithmetic work.

What changes is the structure of the decision and the number of instructions needed to represent it. The control-flow decision has become a data selection in the IR. The backend still decides whether to implement that selection with a branch, a conditional move or another sequence.

This example is deliberately too small for a meaningful performance benchmark. Its value is that the causal explanation can be examined independently of timing noise, and the compiler's actual output can be compared with the proposed reasoning.

## The memory dependence hidden behind scalar values

A more revealing experiment uses two pointers:

```llvm
define i32 @may_alias(ptr %p, ptr %q) {
entry:
  %a = load i32, ptr %p, align 4
  store i32 7, ptr %q, align 4
  %b = load i32, ptr %p, align 4
  %r = sub i32 %b, %a
  ret i32 %r
}
```

Every scalar definition is already in SSA. The two loads are distinct instructions, and the store does not redefine either pointer. Nevertheless, their results are not necessarily equal.

If the pointers designate the same aligned integer, initially containing 3, the store changes that integer to 7 and the function returns 4. If they designate independent integers and p initially contains 3, the function returns zero while q is updated.

The difference is a dependence through memory, not a conflict in the SSA naming discipline.

A second function, disjoint, is identical except for its signature:

```llvm
define i32 @disjoint(ptr noalias %p, ptr noalias %q)
```

Use that signature with the same body. The noalias argument attributes impose a contract on accesses made through the arguments; callers must respect its restrictions. For these particular accesses, the contract excludes the overlapping case just described.

With the same Clang command, the may_alias function retains its two loads, its store and subtraction. The disjoint function is reduced to the following body:

```llvm
entry:
  store i32 7, ptr %q, align 4
  ret i32 0
```

The comparison gives the following static counts, excluding terminators and counting memory accesses and arithmetic only:

| Function | Loads before → after | Stores before → after | Subtractions before → after |
| --- | ---: | ---: | ---: |
| may_alias | 2 → 2 | 1 → 1 | 1 → 1 |
| disjoint | 2 → 0 | 1 → 1 | 1 → 0 |

Both inputs use SSA. The transformation is enabled by additional semantic information, not by the mere presence of SSA names. The store must remain because its effect is observable through q. The loads become unnecessary because the returned difference is always zero on executions satisfying the contract.

LLVM's MemorySSA analysis provides a representation for possible memory dependencies alongside ordinary SSA. Its memory definitions, uses and merge points help passes locate preceding effects that may invalidate a memory observation. Alias analysis is still needed to determine which of those effects can matter to a particular address.

The engineering significance is the separation of concerns. An optimizer need not pretend that all memory locations are independent scalar variables. It can use an efficient, conservative representation of memory state and refine particular questions where stronger information is available.

That arrangement also exposes the danger of incorrectly strengthening a frontend's contracts. An unjustified noalias declaration is not a performance hint that the optimizer may safely ignore. It can remove behavior that callers were depending upon.

## Moving work across a decision

There is another distinction between the conditional selection example and a memory-reading function.

Suppose a boolean chooses whether to load an integer from a pointer or return zero. In the source control-flow graph the pointer need only be usable along the load path. Rewriting the function to load unconditionally and then select between the loaded value and zero changes the operations executed when the condition is false.

If the pointer is null on that path, the original function can return normally while the transformed function performs an invalid access. No SSA property establishes that the load is safe to speculate.

The same issue arises with division by zero and with operations whose side effects must not occur on an unselected path. Conversely, some pure arithmetic instructions can be speculated because they have no immediate side effects and the semantics of their results can be contained. Legality depends on the actual IR contract.

The distinction is particularly subtle in LLVM because undefined behavior is not represented by a single kind of exceptional result. An overflowing add marked nsw produces poison rather than ordinary modular arithmetic. Poison may propagate through other operations; certain uses can trigger undefined behavior. A select, however, does not automatically propagate poison from an unselected value operand. The freeze instruction has another role: it makes an otherwise indeterminate value stable for uses of that result.

A transformation that replaces a select with eager arithmetic on both values therefore requires more reasoning than a conventional truth table. The possible behavior of unselected operands matters.

An optimizer is not simply an algebra system operating on total mathematical functions. It operates on a language that defines which computations are permitted, what their results can mean, and under which conditions an execution has lost its semantic guarantees.

The LLVM [undefined behavior manual](https://llvm.org/docs/UndefinedBehavior.html) gives a detailed treatment of these distinctions. They are relevant to ordinary compiler engineering, not only to exotic examples constructed to defeat optimizers.

## Verification has at least two meanings

Consider a malformed variant of the earlier branch:

```llvm
define i32 @bad(i1 %c) {
entry:
  br i1 %c, label %left, label %right
left:
  %x = add i32 1, 2
  br label %join
right:
  br label %join
join:
  ret i32 %x
}
```

The local name x is assigned exactly once. That is insufficient to establish valid SSA because the right-hand path reaches its use without traversing its definition.

A structural check using llvmlite 0.47.0 with LLVM 20.1.8 rejected this function with the diagnostic that the instruction does not dominate all uses. The same verifier accepted the three complete functions used in the Clang optimization experiment.

This result establishes a narrow but important point. A verifier can distinguish malformed IR from well-formed IR. It does not establish that a well-formed optimized function implements the same behavior as the well-formed function from which it was derived.

For example, a function returning zero after the store in may_alias would be structurally valid. It would nevertheless fail the concrete overlapping-pointer example. The structural verifier cannot infer that its input was intended to implement the other function.

Translation validation asks a different question: whether a proposed transformation respects the semantics of its input. Alive2, presented by Lopes and colleagues at PLDI in 2021, uses solver-based reasoning for LLVM transformations. Its bounded treatment of loops is an explicit practical limitation. Its value is the ability to identify semantic counterexamples that merely checking IR invariants cannot reveal.

There is a useful division of labor here. Structural verification catches malformed graph construction. Targeted tests exercise specific cases, including aliasing and boundary values. Translation validation investigates equivalence or refinement under a formal model. None should be confused with measuring performance.

## Leaving SSA without losing the argument

SSA is especially valuable in the middle end, where a compiler reasons about many abstract values without committing them to physical storage. A real target has a finite register set, instruction constraints, calling conventions and memory costs.

Phi nodes conceptually select values along incoming edges. During lowering they can give rise to edge-specific copies. A register allocator may coalesce some of these copies, but others remain. A set of simultaneous phi transfers can require a carefully scheduled sequence of moves rather than arbitrary sequential assignments.

An optimization that duplicates a computation across branches may reduce later work if constant propagation eliminates one branch or specializes both. It can also enlarge the generated code or extend live ranges enough to increase register pressure. Moving a computation earlier may place its result in competition with other values for longer than before.

These effects are largely absent from a simple count of SSA instructions. For a meaningful performance investigation, the comparison must extend to the final machine code and the input distribution. Instruction selection, spills, memory traffic, branch behavior and code locality all influence the answer.

The broader conclusion is that a representation has a purpose and a domain of validity. SSA makes definitions explicit, constrains their placement and provides a structure in which many optimization questions are easier to express. Memory analysis, semantic contracts, validation and machine-level cost models supply facts that this structure deliberately does not attempt to encode.

The important achievement of SSA is not that it makes optimization automatic. It gives the compiler a language in which a large class of arguments about programs can be made economically, inspected independently and carried forward into subsequent transformations.

## References and reproducibility

- Ron Cytron, Jeanne Ferrante, Barry K. Rosen, Mark N. Wegman and F. Kenneth Zadeck, [Efficiently Computing Static Single Assignment Form and the Control Dependence Graph](https://doi.org/10.1145/115372.115320), ACM TOPLAS 13(4), 1991, pp. 451–490. [Brown University technical report record](https://cs.brown.edu/research/pubs/techreports/reports/CS-91-21.html).
- LLVM, [Language Reference: phi](https://llvm.org/docs/LangRef.html#phi-instruction), [select](https://llvm.org/docs/LangRef.html#select-instruction), [parameter attributes](https://llvm.org/docs/LangRef.html#parameter-attributes), and [add](https://llvm.org/docs/LangRef.html#add-instruction).
- LLVM, [MemorySSA](https://llvm.org/docs/MemorySSA.html) and [LLVM IR Undefined Behavior Manual](https://llvm.org/docs/UndefinedBehavior.html).
- LLVM, [Kaleidoscope: Mutable Variables](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl07.html), for the practical distinction between constructing SSA directly and promoting eligible local storage.
- Nuno P. Lopes, Juneyoung Lee, Chung-Kil Hur, Zhengyang Liu and John Regehr, [Alive2: Bounded Translation Validation for LLVM](https://doi.org/10.1145/3453483.3454030), PLDI 2021, pp. 65–79.

The optimization observations use the three functions above in one LLVM IR module (same, may_alias, disjoint), compiled with Clang 17.0.0 at O2. The dominance check uses llvmlite.binding.parse_assembly followed by ModuleRef.verify with the separately identified LLVM 20.1.8 verifier. The results are instruction-level observations, not throughput measurements. No external illustrations are required; the control-flow sketch and examples are original.
