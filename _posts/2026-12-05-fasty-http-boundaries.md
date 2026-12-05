---
layout: post
title: "State ownership and HTTP boundaries in a C web runtime"
description: "A source-based examination of the 2018 fasty core."
archive_order: 3
project_year: 2018
---

## Abstract

The fasty repository, created November 2018, contains a C/C++ web runtime with platform-specific socket handling, shared library state and an HTTP client. The core illustrates the trade-off between compact procedural interfaces and explicit ownership of connection state.

## 1. Observed structure

library/fasty_core.c initializes process identity, application directory, time state and logging. It maintains static REST header storage, socket state and optional OpenSSL context. Nonblocking socket configuration uses ioctlsocket on Windows and fcntl on Unix-like platforms.

This arrangement reduces the number of parameters passed between functions. It also means that independent callers cannot assume independent request state. The inspected file does not establish a concurrency contract.

## 2. Ownership

A connection-oriented interface can separate process-wide configuration from per-connection and per-request state:

```text
runtime: immutable configuration, logging
connection: socket, TLS session, receive buffer
request: method, target, headers, body
```

The lifetime of a request ends before its connection necessarily ends. Keeping these lifetimes distinct allows connection reuse without retaining unrelated request headers. A bounded header collection should report capacity exhaustion instead of silently ignoring an insertion.

<figure class="technical-figure">
  <img src="/assets/diagrams/fasty-http-boundaries.svg" alt="Ownership and message boundaries" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. Process configuration, transport state and message state have distinct lifetimes.</figcaption>
</figure>

## 3. Framing

HTTP/1.1 framing operates on bytes. RFC 9112 section 2.2 explains why interpreting the entire message as Unicode before determining boundaries can introduce ambiguity. A robust parser should establish message boundaries before interpreting field values, enforce length limits and distinguish incomplete input from malformed input.

A nonblocking socket may return only part of a message. The parser must retain enough state to resume when more bytes arrive. A successful read is not evidence that a complete request has been received.

## 4. Transport trust

The inspected historical core explicitly disables server certificate verification in its optional TLS client initialization. Encryption without peer authentication is insufficient for establishing server identity. A modern client should validate the certificate chain and expected hostname, and propagate verification failure to the caller.

## 5. Evaluation

A useful regression suite would exercise fragmented reads, bounded header storage, connection reuse, independent concurrent requests and certificate validation failures. Measure allocation counts and latency distributions separately. The repository name and README are not performance evidence.

## 6. References

- [fasty source](https://github.com/ilstarno/fasty), library/fasty_core.c.
- [RFC 9112, HTTP/1.1 (2022)](https://www.rfc-editor.org/rfc/rfc9112), particularly sections 2 and 6. This standard postdates the repository and is used for retrospective analysis.
