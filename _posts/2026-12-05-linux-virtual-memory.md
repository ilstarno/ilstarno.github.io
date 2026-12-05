---
layout: post
title: "Linux virtual memory is not physical memory"
description: "Page tables, faults, resident sets and the difference between address space and memory pressure."
category: personal
topic: "Operating systems"
archive_order: 62
---

A memory-mapped model can fit into a process's address space while being entirely unsuitable for interactive inference. The distinction between addressability and residency is the starting point for evaluating claims that storage can replace RAM.

## Three different budgets

Virtual address space determines what can be addressed. Backing determines how mappings can be supported. Residency determines which pages are currently available in physical memory. These are related but not interchangeable.

With illustrative 4 KiB pages, a 1 GiB mapping spans 262,144 pages. Touching 1,024 distinct pages covers only 4 MiB of data, before overhead and sharing. This explains why a large mapping may initially appear inexpensive.

But a dense inference pass that needs the entire mapping has a different access pattern. If a hypothetical 12 GB of weights must be fetched from storage delivering 3 GB/s, the transfer alone takes four seconds. That is a lower bound under those assumptions, not a measurement of a particular engine.

## Why RSS is insufficient

RSS includes shared resident pages; PSS apportions them. Neither alone predicts the next allocation's success. Cgroup limits, dirty pages, reclaimable cache and concurrent consumers also matter. A minor fault does not require storage I/O; a major fault does.

An admission controller should distinguish what is mapped, what is resident and what must become resident during execution. It should account for temporary workspace and reject workloads whose resource requirements cannot be established.

## An experiment worth running

Compare a sequential scan of a file mapping before and after warming it, recording elapsed time, minor and major faults, RSS and PSS. Repeat under a controlled cgroup memory limit. Report the storage device, page size and cache conditions. Do not call a warm-cache result an SSD benchmark.

The operating system's ability to make a mapping succeed is not evidence that an application's latency contract can be met.

Sources: [Linux memory management](https://docs.kernel.org/admin-guide/mm/index.html); [proc filesystem](https://docs.kernel.org/filesystems/proc.html); [cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html).
