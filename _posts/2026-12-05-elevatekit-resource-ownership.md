---
layout: post
title: "Ownership of Windows handles across a Rust FFI boundary"
description: "Resource lifetime and error propagation in the 2024 ElevateKit source."
archive_order: 6
project_year: 2024
---

## Abstract

A native operating-system handle is a resource with an explicit lifetime. Rust's ownership model can express that lifetime even when acquisition and release occur through foreign functions. The TokenManager in ElevateKit provides a small example of this boundary.

## 1. Source and scope

The repository dates to November 2024. The inspected files are src/core/token.rs, src/utils/error.rs and Cargo.toml. The implementation uses winapi bindings and thiserror. This analysis concerns resource ownership and diagnostic behavior, not methods of acquiring elevated access.

## 2. Ownership invariant

The wrapper contains a private HANDLE. Its constructor returns a Result; a successful instance owns the acquired handle. Drop closes it. There is no Clone implementation in the inspected wrapper.

The important invariant is that each successfully acquired owned handle is released exactly once. Borrowed handles must not be placed into an owning wrapper without a corresponding ownership transfer. Copying a raw handle value does not duplicate the operating-system resource.

<figure class="technical-figure"><img src="/assets/diagrams/elevatekit-resource-ownership.svg" alt="Acquisition either returns an error or transfers ownership to a wrapper which releases the resource on drop" width="720" height="180"><figcaption>Figure 1. Ownership begins only after successful acquisition.</figcaption></figure>

## 3. Error representation

The error module distinguishes token, privilege, configuration, I/O and Windows errors. WindowsError captures a numeric operating-system error and can associate it with an operation category and context. The inspected token constructor returns a token-specific error without retaining that numeric cause.

An error taxonomy is most useful when it preserves both the failing operation and the underlying diagnostic. Otherwise two failures with different causes become indistinguishable to the caller. Capture the platform error at the failure boundary before unrelated calls can alter it.

## 4. Lifetime and concurrency

A destructor provides deterministic cleanup during ordinary scope exit and unwinding. It does not run after every form of process termination. The operating system's process cleanup remains a separate guarantee.

A safe interface should distinguish ownership from borrowing, and document whether a resource may be shared between threads. The mere presence of an unsafe foreign call does not establish that the enclosing abstraction is sound.

## 5. Verification

A test double for resource acquisition and release can count successful acquisitions and releases. Exercise acquisition failure, early return, nested scopes and ownership transfer. Verify that a failed acquisition creates no owner and that moving an owner does not release the resource prematurely. Platform integration tests should run with ordinary authorized access and verify diagnostic propagation.

## 6. References

- [ElevateKit source](https://github.com/ilstarno/ElevateKit), src/core/token.rs and src/utils/error.rs.
- [Rust documentation: Drop](https://doc.rust-lang.org/std/ops/trait.Drop.html).
- [Microsoft: CloseHandle](https://learn.microsoft.com/en-us/windows/win32/api/handleapi/nf-handleapi-closehandle).

The observations are from source inspection; no Windows integration tests were executed.
