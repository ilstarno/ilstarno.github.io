---
layout: post
title: "Memory ownership across six PDF engine hosts"
description: "A shared native boundary for five language SDKs and WebAssembly."
archive_order: 33
---

## Abstract
A native engine used by multiple runtimes needs a contract for memory ownership, errors and cancellation that survives language boundaries.

## Ownership
Inputs are borrowed for the duration of a call. Output buffers are represented by opaque handles, accessed through data and length operations, and released by the caller using the matching native release function. SDKs copy results into their own managed representation before releasing the native handle.

## Error handling
Errors use a numeric status and a thread-local message. Reading the message must happen on the same operating-system thread before another native call changes it. The Go binding pins its goroutine to that thread for this interval. Progress callbacks borrow their data only during invocation.

## Portability
The inspected engine exposes 16 C functions at ABI version 2. Five native SDKs target Rust, Go, C#, Java and PHP; a WebAssembly host uses linear memory. Five SDK conformance programs were run, checking the exposed surface by name. This does not establish argument-layout compatibility under every toolchain or absence of memory leaks.

## Verification strategy
Useful follow-up experiments include allocation-failure injection, concurrent error retrieval, repeated calls with large buffers and ABI layout checks across architectures.

[ pdfShield research collection](/projects/pdfshield/).
