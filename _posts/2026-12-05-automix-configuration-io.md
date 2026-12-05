---
layout: post
title: "Configuration files as a persistence boundary"
description: "An examination of file encoding, concurrent access and durability in Automix."
archive_order: 4
project_year: 2019
---

## Abstract

Automix, created June 2019, contains an INI file interface that separates file access from parsing. Its FileIniDataParser illustrates several subtle persistence concerns: encoding defaults, concurrent readers and writers, error classification and replacement of configuration files.

## 1. Source observations

ReadFile opens a FileStream with FileAccess.Read and FileShare.ReadWrite, then delegates to ReadData through a StreamReader. The default encoding argument is ASCII. WriteFile defaults to UTF-8 and opens the destination using FileMode.Create. Both paths use scoped disposal. IOException is rethrown while other read exceptions are wrapped in ParsingException.

## 2. Encoding contract

An ASCII default on read and UTF-8 default on write is asymmetric. StreamReader may detect a byte-order mark, but a UTF-8 file without one can be interpreted incorrectly by an ASCII reader. A round-trip test should include non-ASCII keys and values, with and without a BOM. A consistent encoding contract is preferable to relying on incidental detection.

## 3. Concurrent access

FileShare.ReadWrite permits compatible concurrent opens; it does not provide a consistent snapshot. If another process modifies the file while a reader consumes it, the reader may see incomplete or mixed content. Configuration parsing should operate on a stable snapshot or use an explicit coordination mechanism.

## 4. Replacement and durability

FileMode.Create truncates an existing destination. A failure during serialization can therefore leave a partial file. An alternative is to serialize to a temporary file in the same directory, flush according to the required durability contract and replace the destination using a platform-supported atomic operation. Atomic visibility and survival after power loss are separate properties.

```text
serialize -> temporary file -> validate -> flush -> replace
```

Permissions, ownership and directory durability require platform-specific treatment. Concurrent writers also need coordination if lost updates are unacceptable.

<figure class="technical-figure">
  <img src="/assets/diagrams/automix-configuration-io.svg" alt="Configuration replacement" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. The old file remains visible until replacement; durability depends on the filesystem contract.</figcaption>
</figure>

## 5. Verification

Test empty paths, missing files, invalid encoding, malformed syntax, concurrent replacement and interruption during writes. Verify that readers see either the previous complete configuration or the replacement under the selected filesystem contract.

## 6. Source

[Automix repository](https://github.com/ilstarno/automix), Automix/ini_parse/ini_parser.cs. The analysis concerns the inspected file interface; it does not attribute the underlying parser's original authorship or assert that the replacement algorithm is implemented.
