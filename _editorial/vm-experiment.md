# Linux virtual memory experiment

Run with `python _editorial/vm-experiment.py` on Linux x86-64. The experiment uses a temporary 64 MiB file and a 64 MiB anonymous mapping, with no global cache eviction, no privileged calls and no intentional memory pressure. Environment: Linux 6.18.64, Python 3.13.5, 4096-byte base page, /tmp overlay filesystem, cgroup memory.max 4294967296 bytes, memory.high max, overcommit mode 0, THP policy madvise. The script requests MADV_NOHUGEPAGE for each mapping. Hardware storage device and physical I/O not characterized.

Observed stdout from the single run:

```text
Linux 6.18.64 x86_64 3.13.5 page 4096
label | Size KiB | RSS KiB | PSS KiB | Private_Dirty KiB | mincore pages
anonymous untouched | 65536 | 0 | 0 | 0 | 0
anonymous 1024 writes | 65536 | 4096 | 4096 | 4096 | 1024
anonymous discarded | 65536 | 0 | 0 | 0 | 0
file A untouched | 65536 | 0 | 0 | 0 | 16384
A first scan: checksum=114688, minor=561, major=0, ns=1750391
file A scanned | 65536 | 65536 | 65536 | 0 | 16384
A repeat scan: checksum=114688, minor=0, major=0, ns=620215
B first scan: checksum=114688, minor=560, major=0, ns=1612878
file A both scanned | 65536 | 65536 | 32768 | 0 | 16384
file B both scanned | 65536 | 65536 | 32768 | 0 | 16384
file A after B writes | 65536 | 65536 | 34816 | 0 | 16384
file B after B writes | 65536 | 65536 | 34816 | 4096 | 16384
All assertions passed.
```

The timings include Python execution and are not storage benchmarks. Fault counters are process-wide deltas; smaps and mincore are sequential snapshots, not an atomic combined observation. Sharing is demonstrated with two mappings in one process, not multiple independent workers. The script asserts expected mapping size, scan checksums, anonymous discard semantics and private-write isolation; exact residency counts and timings are observations, not portable test assertions. Independent reruns, controlled cgroup pressure, hardware counters and cold storage testing remain outstanding.
