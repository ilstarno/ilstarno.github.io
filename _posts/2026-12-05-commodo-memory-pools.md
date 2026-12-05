---
layout: post
title: "Physical memory, address space and device budgets"
description: "Why memory observations cannot be treated as interchangeable capacity."
archive_order: 27
---

## Different scopes

A machine may report physical RAM, process address space, container limits and a GPU working-set recommendation. These describe different resources. A model can fit one limit and exceed another.

Commodo's platform research separates operating-system observations from accelerator observations. Linux cgroup limits can constrain a process independently of host RAM. Windows commit and virtual address space are distinct. Metal shared backing can be visible to CPU and GPU without creating two independent physical pools.

## Worked accounting

Consider a hypothetical shared 16 GiB pool. A 6 GiB allocation visible to both processors consumes 6 GiB, not 12 GiB. If a separate 2 GiB staging buffer coexists with it, the charge becomes 8 GiB. A driver recommendation is neither a reservation nor evidence that these bytes are currently available.

For a discrete device, host and device allocations need separate budgets. An operation that copies 2 GiB from host to device may require both allocations during transfer. The peak depends on lifetime overlap, not only the final placement.

## Measurement

Record requested bytes, observed residency, copies, pressure and wall time. Test changed pressure before admission, transfer failure and stale allocation generations. Keep capability detection distinct from execution evidence. Cross-compilation does not establish that a driver can execute a workload.

## References

- [Linux cgroup memory controls](https://docs.kernel.org/admin-guide/cgroup-v2.html#memory-interface-files)
- [Metal storage modes](https://developer.apple.com/documentation/metal/setting-resource-storage-modes)


[Commodo AI research collection](/projects/commodo-ai/).
