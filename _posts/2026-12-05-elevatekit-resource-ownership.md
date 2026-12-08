---
layout: post
title: "Ownership of Windows handles across a Rust FFI boundary"
description: "Resource lifetime and error propagation in the 2024 ElevateKit source."
archive_order: 6
project_year: 2024
---

An operating-system handle is a small value with a surprisingly large contract. It refers to a resource that the program does not allocate or destroy in the same way as ordinary memory. It may represent a file, a synchronization object, a communication channel or another object maintained by the kernel. Its validity depends on the system that issued it, and its lifetime is governed partly by rules outside the programming language.

This is a useful place to examine what Rust actually contributes to systems programming. A compiler can enforce relationships between values whose ownership has been expressed in its type system. It cannot infer the contractual meaning of an arbitrary integer or pointer supplied by an operating-system API. The transition between those two worlds is where an abstraction earns its claim to safety.

A small example appears in the 2024 ElevateKit source, specifically the [TokenManager implementation](https://github.com/ilstarno/ElevateKit/blob/364533d03da926e5723066532d9336f444362feb/src/core/token.rs) and its [error definitions](https://github.com/ilstarno/ElevateKit/blob/364533d03da926e5723066532d9336f444362feb/src/utils/error.rs). These files are interesting because they contain both a lifetime-management decision and a diagnostic decision. Neither requires a discussion of changing access privileges. The more general engineering question is how an application should represent an operating-system resource and the consequences of failing to acquire or release it.

## A raw value does not describe its lifetime

In a C interface, two parameters may have exactly the same machine representation while imposing completely different obligations on their callers. One may identify an object that is lent for the duration of an operation. The other may identify a newly acquired resource for which the recipient must arrange cleanup. The representation does not tell the caller which interpretation is correct.

A Rust declaration obtained from a foreign-language binding is subject to the same limitation. A type alias can make a function signature more recognizable, but the alias does not establish ownership. The operating-system documentation, rather than the size or spelling of the foreign type, determines what the program is permitted to do with it.

The historical ElevateKit wrapper is a Rust struct containing a private handle field. Its constructor calls the native acquisition API, examines the returned success indication and constructs the wrapper only on success. Its destructor invokes the corresponding release function. The inspected implementation has no Clone or Copy implementation for the wrapper.

This is already a meaningful distinction from distributing a raw handle among unrelated functions. The object associated with a successful constructor has a single Rust owner and a defined cleanup path. Ordinary clients of the wrapper cannot directly assign to its private field.

There are nevertheless two boundaries to consider. The first is the foreign acquisition call, where the program relies on the documented interpretation of success and its output parameter. The second is the release call, where the program relies on the validity of the stored handle and the suitability of the selected release routine.

A private field narrows the number of places where these invariants need to be established. It does not establish them automatically.

## Ownership is a relationship, not an address

A common error in resource-management discussions is to equate a resource with the value used to identify it. The distinction matters when two valid handles refer to the same operating-system object.

The owner of a handle is responsible for that handle's lifetime. It does not necessarily have exclusive access to the object itself. A separate handle can refer to the same object, and that second handle can carry its own release obligation.

Consider the following abstract example. A library has received one owned reference H1 to an object O. A second independently acquired reference H2 also identifies O.

| Event | Owned references | Consequence |
| --- | --- | --- |
| Initial acquisition | H1 | One release obligation |
| Independent acquisition | H1, H2 | Two release obligations |
| Move H1 to another Rust variable | H1, H2 | No new obligation |
| Borrow H2 temporarily | H1, H2 | No new obligation |
| Release H1 | H2 | First obligation discharged |
| Release H2 | None | Both obligations discharged |

This table deliberately models handle ownership rather than all the conditions controlling the kernel object's destruction. There may be additional references or pending operations outside the application. The central point is that ownership transfer, borrowing and independent acquisition must not be confused.

When a Rust value moves, the obligation associated with that value moves with it. It is not necessary to create a new operating-system resource. Conversely, copying the bits of a handle into another owning wrapper does not create a second valid release obligation. It simply creates disagreement about who owns the first one.

The design of the interface should make that disagreement difficult to express. A move-only wrapper addresses one part of the problem; an explicit borrowed representation addresses another. If independent ownership is required, the operation that obtains it must be distinguished from an ordinary copy.

## Acquisition and the point at which ownership begins

The ElevateKit constructor is noteworthy for returning a Result rather than manufacturing a wrapper around a failure sentinel. The failure path returns an error; the success path returns an initialized owner. This separates the two meanings in the public type instead of requiring each caller to remember an additional test.

The [Microsoft acquisition documentation](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocesstoken) describes the success indication, output handle and corresponding cleanup responsibility. That contract is the basis for the wrapper's interpretation of the foreign return value.

The design becomes more difficult when construction involves several resources. Suppose a generic component needs to acquire two independent resources, validate a configuration and initialize an internal data structure. If the second acquisition fails, the first still requires cleanup. If validation fails after both have succeeded, both require cleanup.

One approach is to collect raw values and explicitly unwind each possible failure path. That can work, but every new fallible step creates another place where the cleanup logic must remain correct.

Another approach is to establish ownership immediately after each successful acquisition. Subsequent steps operate on initialized owners. The normal destruction rules then handle early returns without requiring the surrounding constructor to reconstruct a history of all successful acquisitions.

<figure class="technical-figure"><img src="/assets/diagrams/elevatekit-resource-ownership.svg" alt="Successful acquisition transfers ownership to a wrapper; failed acquisition creates no owner" width="720" height="180" loading="lazy"><figcaption>Figure 1. Acquisition and release are separate transitions. A failed acquisition does not create the release obligation associated with a successful one.</figcaption></figure>

The abstraction is valuable because it reduces the number of independent facts that a caller must remember. A successful local variable means that the object is available and that its cleanup has an owner. A failed Result means that the caller must decide what to do about the failure, rather than also determine whether it has inherited an invalid resource.

## The standard library already expresses much of this contract

Rust's Windows I/O module offers a particularly useful comparison with the historical wrapper. Its [documentation](https://doc.rust-lang.org/std/os/windows/io/index.html) distinguishes raw, borrowed and owned handles. These are different representations of the relationship between a program and a system resource, even when their underlying values are similar.

An [OwnedHandle](https://doc.rust-lang.org/std/os/windows/io/struct.OwnedHandle.html) represents the responsibility for releasing an eligible Windows handle. A [BorrowedHandle](https://doc.rust-lang.org/std/os/windows/io/struct.BorrowedHandle.html) associates access with a lifetime. The latter is useful for functions that need to operate on a resource without assuming responsibility for its destruction.

There is a reason to prefer these established primitives when their contracts fit. A project-specific type may still be necessary to express which operations are meaningful for a particular resource. But it need not recreate general-purpose I/O ownership rules inside every domain-specific abstraction.

A wrapper around an existing ownership primitive can therefore express two different kinds of information. The inner value concerns lifetime and cleanup. The outer type concerns the application domain: what sort of resource it represents, which methods are available and which errors a caller should expect.

This separation also prevents a misleading generalization. Not every resource identified by a Windows handle-like value uses the same release function. The standard library documentation explicitly distinguishes handles eligible for CloseHandle from registry-key resources requiring a different routine. A universal wrapper that ignored this distinction would obscure the contract rather than improve it.

A practical review should ask whether the wrapper's resource family is precise enough to select the correct destructor. The choice should follow from the acquisition contract, not from the convenience of using one representation for every native object.

## Destruction is not a universal completion guarantee

Resource acquisition is initialization, commonly called RAII, connects a resource's management to an object's lifetime. In Rust this is especially useful because [the destruction rules](https://doc.rust-lang.org/reference/destructors.html) are part of the language specification. An initialized local owner is normally destroyed when its scope ends, including ordinary early returns and applicable unwinding paths.

The word normally matters. Rust does not require destructors to run in every possible execution. A process can terminate without unwinding. A program may intentionally leak a value using the safe [mem::forget operation](https://doc.rust-lang.org/std/mem/fn.forget.html). Aborting executions and explicit ownership transfers also require separate treatment.

Consequently, a sound unsafe abstraction must not depend on its destructor running for memory safety. Cleanup remains important for resource consumption, but the type should not make an otherwise safe operation become unsound merely because a caller deliberately leaks it.

There is another subtlety in the ElevateKit destructor: it invokes CloseHandle but does not inspect the returned value. The [Windows release documentation](https://learn.microsoft.com/en-us/windows/win32/api/handleapi/nf-handleapi-closehandle) defines both success and failure. The Rust Drop interface, by contrast, has no Result return channel.

This difference is not peculiar to native handles. A buffered writer may encounter an error when finalizing a stream. A connection may fail during a protocol shutdown. A transaction may require confirmation that the remote system has accepted its final state. A destructor is a convenient mechanism for ordinary cleanup, not a substitute for every explicit completion operation.

When the outcome of finalization is part of the application's correctness contract, the public interface should make that outcome observable. An explicit, consuming completion operation can report its result, while a destructor remains responsible for appropriate cleanup on abandonment. The exact failure semantics have to be determined for each resource family: not every failed release can safely be retried, and reporting an error does not necessarily imply that the resource is still open.

A kernel's cleanup of process-owned resources at process exit also says little about whether the application finished its higher-level work. Releasing a local reference and completing an externally visible operation are different events.

## Error information has a lifetime too

The inspected error module distinguishes token, privilege, configuration, I/O, validation and Windows-specific failures. Some variants allow an underlying error to be attached; another records a numeric platform code and context. This is a useful foundation for diagnostics.

The constructor itself does not use that foundation fully. On acquisition failure it creates a TokenError with the operation category OpenProcessToken and an absent source. A caller learns which operation failed, but not the native diagnostic associated with that particular failure.

The missing information matters because the application is likely to encounter different failure conditions that require different handling. Two failed acquisitions are not necessarily equivalent merely because they occurred in the same function.

Windows provides a thread-associated error mechanism whose meaning depends on the preceding API call. The documentation for [GetLastError](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-getlasterror) explains that subsequent operations can change the recorded value. Diagnostic capture therefore has a temporal constraint analogous to the resource lifetime itself: information must be captured while its relationship to the failing operation is still established.

An error representation should separate the stable facts useful for programmatic handling from the descriptive text intended for a human reader. The operation, underlying code and any relevant causal information belong to the former category. A display message can be generated from these facts without becoming the only record of the failure.

The historical module already provides a method that reads the native error value and converts it into a Windows-specific variant. The issue is not the absence of a possible error type. It is the lack of a connection between the failing constructor branch and that diagnostic mechanism.

A more general architectural observation follows: a well-designed error enumeration is of limited use if the actual error paths discard their evidence before constructing it. Diagnostics need to be part of the contract at the boundary where a failure occurs.

## Thread ownership and object semantics

Lifetime safety and concurrency safety are related, but neither implies the other. It is possible to guarantee that a borrowed handle remains valid while still permitting operations whose combined effects are logically inconsistent.

For example, an application may need to read an object's state, evaluate a condition and issue a subsequent operation. Preventing destruction during this sequence does not establish that the state will remain unchanged between the two calls. Another reference to the same object may exist outside the current Rust value.

A review of a native wrapper should therefore distinguish at least three questions. Can the owned representation be moved between threads? Can the same representation be borrowed by several threads? Can the operations on the underlying object be composed without additional coordination?

The answers depend on the platform API and the abstraction being exposed. They should not be inferred merely from the fact that a foreign value fits into a pointer-sized field. Nor should synchronization be added indiscriminately: an application-level mutex cannot coordinate external participants that do not observe it.

This is where domain-specific types continue to matter even when general ownership is handled by the standard library. The type can represent the permissible sequencing of its operations and distinguish a consistent observation from a potentially stale one. The implementation can then document where coordination belongs and where it cannot be guaranteed.

## Verifying the obligation rather than the implementation language

The lifetime contract can be made testable before introducing any native calls. Imagine a resource provider that issues unique abstract reference identifiers and records their release. A wrapper test can then observe the relationship between acquisition outcomes and cleanup events independently of the actual kernel.

| Scenario | Expected acquired references | Expected release events |
| --- | ---: | ---: |
| Acquisition fails | 0 | 0 |
| Successful ordinary scope exit | 1 | 1 |
| Ownership moves between variables | 1 | 1 |
| Temporary borrow followed by scope exit | 1 | 1 |
| Second acquisition fails after the first succeeds | 1 | 1 |
| Two independently acquired references | 2 | 2 |

The counts refer to completed ordinary cleanup paths, not deliberately leaked values, aborted processes or release failures. In the move and borrow cases, it matters when the release occurs, not just how many times. Releasing too early is wrong even when the final count happens to be correct.

The table is an original test specification. It provides a starting point for a model that can reject duplicate releases, detect the use of closed references and establish the absence of an owner following acquisition failure. Native integration testing remains necessary because a model cannot establish that the platform binding, actual resource family or release function obeys its assumptions.

A separate diagnostic test can arrange for an acquisition to fail with a known abstract cause and verify that the reported error preserves that cause and the failing operation. The resulting tests answer different questions from a compiler accepting the program. Compilation establishes properties of the representation and language-level operations; testing the boundary establishes whether the representation corresponds to the foreign contract.

The small ElevateKit wrapper captures an enduring idea in systems engineering. Ownership reduces the number of places that need to reason about a resource's lifetime. Its effectiveness depends on identifying the correct ownership boundary, preserving the meaning of failures and distinguishing local cleanup from the completion of work outside the process.

Rust provides the vocabulary for expressing many of these relationships. The operating-system interface supplies the facts that make them true.
