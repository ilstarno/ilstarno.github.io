---
layout: post
title: "State ownership and HTTP boundaries in a C web runtime"
description: "A source-based examination of the 2018 fasty core."
archive_order: 3
project_year: 2018
---

A small HTTP runtime makes visible several obligations that a larger framework can conceal. A socket is a resource, a connection is a continuing relationship between endpoints, and an HTTP exchange is a transaction with a particular request and response. These concepts are closely related but have different lifetimes. Treating them as one object simplifies the first implementation and complicates many of the guarantees that become important later.

The historical [Fasty repository](https://github.com/ilstarno/fasty), dating to 2018, provides an example through its C core in library/fasty_core.c. The discussion concerns the inspected source, not a claim about a contemporary deployment or a performance comparison with other runtimes. The HTTP specifications published in 2022 provide a retrospective reference for evaluating the architecture.

## Where state lives

The core maintains a static collection of REST headers, a count of populated entries, a socket and optional OpenSSL state. These declarations give the implementation a readily available place to store information across calls. They avoid passing a request or connection object through every function. For a caller issuing one operation at a time under a disciplined usage convention, the arrangement can be understandable and convenient.

The difficulty emerges when independent operations need independent histories. A request header belongs to the operation that supplied it. A transport buffer belongs to the connection that received its bytes. A trust policy belongs to the configuration under which an endpoint is contacted. These are different reasons for retaining information, and they imply different rules for discarding or replacing it.

| State | Natural lifetime |
| --- | --- |
| Immutable runtime configuration | Runtime instance |
| Socket and transport buffers | Connection |
| Authentication and peer identity | Authenticated connection and applicable policy |
| Request fields and body | Individual exchange |
| Cancellation and deadline | Operation |
| Application result | Caller-defined lifetime |

The central architectural issue is not whether a variable is global in the C language. It is whether the ownership of mutable information corresponds to the entity whose behaviour that information controls. A global immutable lookup table is quite different from a global mutable collection of request fields.

The inspected interface does not establish independent concurrent request contexts. It would be inappropriate to infer that such calls are supported merely because individual socket operations can be nonblocking. Nor does the absence of an explicit context object establish that every historical use was concurrent or incorrect. An application may serialize access externally. That convention, however, is an additional requirement that callers must understand.

## Convenience and the cost of coordination

Imagine two callers preparing requests with different application-specific headers. If preparation modifies a shared collection, the identity of the eventual request depends on the ordering of those modifications and the subsequent rendering operation. Protecting each setter with an individual lock would prevent some forms of simultaneous memory access, but it would not make a sequence of setters followed by a send into one indivisible logical operation.

A lock around the entire exchange could establish isolation, at the cost of serializing callers through the protected resource. Independent request contexts would establish another form of isolation by giving each caller its own state. A connection pool could then govern a smaller shared resource: the set of transport connections available for appropriate exchanges.

Neither approach is universally preferable. A compact utility that deliberately performs one operation at a time can reasonably choose serialization. A runtime intended for independent clients benefits from making that independence explicit. The important requirement is that the interface communicate the chosen contract rather than leaving correctness dependent on an undocumented pattern of calls.

Nonblocking I/O is orthogonal to this decision. A single operation can use nonblocking sockets while the application as a whole remains serialized. Multiple independent operations can also be implemented with blocking I/O and separately owned resources. The scheduling mechanism determines how execution waits; the ownership model determines which operations are allowed to change which state.

## Bounded collections and meaningful failure

The historical header setter uses a fixed-capacity array. It copies names and values into bounded character buffers and returns without adding another entry when its capacity test is reached. A fixed allocation has legitimate advantages: its maximum storage is predictable and the allocator is not required on every insertion.

Predictable allocation should not be confused with successful construction of the requested message. If the caller believes a required field has been installed but the collection has silently refused it, the resulting exchange may have different semantics from the intended exchange. An explicit capacity error would let the caller abandon construction or adopt another supported representation.

There is also an important distinction between rejecting an excessively long field and truncating it. A shortened value is not necessarily an acceptable approximation to the original. Identifiers, media types and opaque application data can derive their meaning from the entire value. Storage policy should therefore be separated from the policy for interpreting and accepting fields.

Another source observation concerns the use of case-sensitive comparison in the mutation functions and a different comparison approach when testing for the presence of a header. HTTP field identity is case-insensitive under [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-5.1). A collection that supports insertion, replacement, removal and lookup needs one consistent definition of identity across these operations. It also needs a policy for fields that can legitimately appear more than once. A general-purpose dictionary is not, without further rules, a complete HTTP field model.

## The transport is not a message

The operating system can return a portion of the available stream to a receiving application. There need not be any correspondence between that portion and the logical extent of an HTTP message. The sender's write calls, network packet boundaries and receiver's read calls are not interchangeable units.

A useful invariant for a streaming decoder is that the interpretation of a valid stream should be independent of how the same bytes are delivered to it. A decoder can expose a result indicating that it needs additional input, has completed an object, or has encountered an error. Its state must retain the information necessary to resume after an incomplete read.

Consider a purely abstract record format containing a one-byte payload length followed by that number of payload bytes. A four-byte record can be delivered intact, one byte at a time, or according to any other partition of its byte sequence. There are three internal positions at which a partition can occur, hence eight possible partitions if each position is either split or not split. An appropriate test can examine all eight. This example establishes a finite test strategy for a simple format, not a proof of an HTTP decoder or a benchmark of Fasty.

For HTTP, the meaning of a body also depends on the preceding message information and the exchange context. [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112.html) defines the framing rules, the interpretation of incomplete messages and conditions for persistent connections. These obligations extend beyond recognizing the end of the field section.

One consequence is that a connection should not be considered reusable merely because the application has received enough information to display a result. The transport state must also be suitable for the next exchange. If a response has not been consumed completely, the application must either finish processing it under the relevant contract or discard the connection. An incomplete operation cannot be made complete by returning the socket to a pool.

## Time and cancellation

Fasty's source has distinct platform branches for configuring nonblocking sockets: Windows uses ioctlsocket, while the Unix-like branch uses fcntl. The portability boundary is real, but a portable application also needs a common interpretation of the outcomes returned by its transport.

An operation that cannot currently make progress is different from one whose connection has ended. A temporary inability to write does not mean that all requested bytes have been transmitted. A successful transport write does not establish that the remote application has completed its work.

Time limits illustrate the importance of separating the operation from its individual stages. Suppose a hypothetical caller has a two-second end-to-end deadline. Name resolution takes 400 milliseconds, establishment of the connection takes another 500, and preparing the secure session takes 300. Only 800 milliseconds remain for the rest of the exchange. If each stage is instead granted a fresh two-second allowance, the original end-to-end requirement is no longer enforced.

A deadline should therefore accompany the logical operation and be evaluated against an appropriate monotonic clock. Each stage can impose a stricter local limit where necessary. Cancellation should also have an ownership consequence: resources belonging to an abandoned operation must not be reused in a state that allows a later caller to inherit its incomplete work.

A timeout is evidence that an expected observation was not obtained within the allotted interval. It is not evidence that the server made no change. [RFC 9110's treatment of idempotent methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) makes this distinction relevant to retry decisions. A client needs knowledge of the operation's semantics, not only the fact that its connection failed.

## Encryption and identity

The historical optional TLS initialization explicitly selects SSL_VERIFY_NONE and logs a warning about ignoring server certificate errors. The comment describes this as temporary. The source establishes that this policy was present in the inspected code; it does not establish where or how that version was deployed.

Encryption and peer authentication are separate properties. Protecting bytes in transit is insufficient when the communicating party has not been established as the intended endpoint. A modern client needs an explicit trust policy, verification of the certificate chain and verification of the expected service identity. The resulting failure must remain observable to the application rather than being transformed into a successful exchange.

This also changes the meaning of connection reuse. A connection is not just a socket associated with an address. It embodies an established security context. A pool must preserve the conditions under which the connection is acceptable for the requested operation. A runtime should not treat a connection established under one trust policy as automatically suitable for another.

A design that permits a deliberately restricted testing exception needs to distinguish it clearly from its normal authenticated mode. The historical warning is useful evidence that the source recognized a distinction, but a warning alone does not establish the desired security property.

## Measuring an architecture rather than a function

A runtime's quality cannot be inferred from the small number of allocations made by one helper or the speed with which a socket accepts bytes. Different workloads exercise different resources. A request that spends most of its lifetime waiting for an upstream service imposes a different scheduling problem from a request that consumes substantial CPU time.

Consider an illustrative system with ten available connection slots and a mean occupation time of half a second per completed exchange. Under stable saturation and assuming the slots are the limiting resource, the corresponding throughput is twenty exchanges per second. If occupation time doubles, the same slots support ten per second. Reducing the execution time of a small header lookup does not resolve a bottleneck dominated by connection occupation.

This is a simplified application of the relationship between throughput, occupancy and time. Actual measurements would need to establish whether the workload is stable, which resource is saturated, and whether the reported mean represents the exchanges of interest. Tail latency, failures and incomplete operations need independent accounting.

The natural regression tests follow the architecture. They should exercise request isolation, capacity exhaustion, preservation of field identity, incomplete input, cancellation, transport failure and connection reuse. Peer authentication needs separate tests with controlled certificates and known expected identities. Cross-platform tests must examine actual operating-system outcomes rather than assuming that two wrappers with the same function name behave identically.

The inspected source has not been compiled or executed as part of this analysis. The examples are deliberately constructed to expose contracts that a future implementation or historical regression suite could test.

The enduring value of a small runtime is that its responsibilities can be examined without the abstraction layers of a larger framework. The most useful lesson from Fasty is not that a procedural interface should be replaced by a particular programming style. It is that every shared resource, every stream boundary and every decision to reuse a connection carries an obligation. Making those obligations explicit allows performance, portability and correctness to be considered together rather than traded against one another without evidence.
