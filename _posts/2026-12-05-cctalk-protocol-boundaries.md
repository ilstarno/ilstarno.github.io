---
layout: post
title: "Framing and transaction boundaries in peripheral protocols"
description: "Protocol engineering notes associated with the 2016 ccTalkPlusPlus repository."
archive_order: 2
project_year: 2016
---

## Abstract

Peripheral communication requires a distinction between transport bytes, validated frames and application transactions. The ccTalkPlusPlus repository dates to October 2016 and describes a C++ implementation of ccTalk. Its public README is the surviving evidence used here; the following is a general protocol analysis rather than a reconstruction of its implementation.

## 1. Problem

A serial read is not a message boundary. A device response may arrive in fragments, and several frames may be present in a single receive buffer. A parser must retain incomplete input without interpreting it as a completed transaction.

## 2. Frame processing

A conventional simple-checksum ccTalk frame consists of destination, data length, source, header, data and checksum. The data length determines the expected frame extent. Other protocol variants require their corresponding integrity rules.

<figure class="technical-figure"><img src="/assets/diagrams/cctalk-protocol-boundaries.svg" alt="Serial input passes through framing and validation before transaction dispatch" width="720" height="180"><figcaption>Figure 1. Transport, framing and transaction state are separate layers.</figcaption></figure>

A bounded parser can accumulate bytes, determine the expected extent once the header is available, and emit a frame only after integrity validation. A checksum detects some transmission errors; it is not cryptographic authentication.

## 3. Transaction state

The application needs to associate a validated response with an outstanding request. Timeouts, unexpected responses and transport disconnection are distinct outcomes. A timeout does not establish that a peripheral failed to execute a command. Automatic retries must therefore depend on the semantics of the operation.

## 4. C++ interface considerations

A transport abstraction should expose byte-oriented reads and writes. A frame decoder should own its partial input and return incomplete, invalid or complete results. Transaction state should be independent of the decoder so that testing does not require a physical peripheral.

## 5. Evaluation

Use synthetic streams containing fragmented frames, concatenated frames, truncated input and invalid integrity fields. Verify bounded memory use and deterministic handling of incomplete data. A hardware test should use an authorized laboratory peripheral and document the protocol variant and timing assumptions.

## 6. Source

[ccTalkPlusPlus repository](https://github.com/ilstarno/ccTalkPlusPlus). The public repository contains only a brief README; no implementation or hardware test results are available there.
