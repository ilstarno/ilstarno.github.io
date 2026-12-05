---
layout: post
title: "Linux virtual memory is not physical memory"
description: "Page tables, faults, resident sets and the difference between address space and memory pressure."
category: personal
topic: "Operating systems"
archive_order: 62
---

A process can reserve a large virtual address range without immediately occupying an equivalent amount of physical RAM. Linux maintains mappings between virtual addresses and backing storage, with page tables providing the translations used by the processor.

## A worked example

For an illustrative 4 KiB page size, a 1 GiB range contains 262,144 pages. If a program touches only 1,024 distinct pages, the touched data covers 4 MiB. Page tables and other overhead are additional, and actual resident memory depends on mapping type, sharing and kernel behavior.

A minor page fault can be resolved without reading data from storage; a major fault requires I/O. Neither is automatically a programming error.

## What memory metrics measure

Virtual size describes mapped address space. RSS describes resident pages attributed to a process, including shared pages. PSS apportions shared pages among processes. Summing RSS across processes can therefore overcount physical memory.

Memory pressure also depends on reclaimable page cache, dirty pages and cgroup limits. A container may encounter its own memory limit even when the host has available RAM.

## Engineering implications

An mmap-based database or inference engine should distinguish reserved address space, committed backing and currently resident pages. Mapping a model does not guarantee that decoding can read it at RAM bandwidth. Repeated faults can dominate latency.

Sources: [Linux memory management documentation](https://docs.kernel.org/admin-guide/mm/index.html); [proc filesystem documentation](https://docs.kernel.org/filesystems/proc.html); [cgroup v2 memory controller](https://docs.kernel.org/admin-guide/cgroup-v2.html).
