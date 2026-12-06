# CPU locality experiment

The article's two benchmark tables are from actual executions in a shared Linux x86_64 environment. GCC (Debian 14.2.0-19) 14.2.0; exposed CPU AMD EPYC 9V74 80-Core Processor; 64-byte coherency line size from sysfs; lscpu reported 96 KiB L1d (3 instances), 3 MiB L2 (3 instances), 32 MiB L3 (1 instance). Process affinity originally 0–4, execution pinned to logical CPU 0. Memory cgroup limit 4 GiB. The numbers below are measured elapsed time per logical record, not hardware events, bandwidth or a product benchmark.

Reproduce from the repository root (choose a permitted CPU if CPU 0 is unavailable):

```sh
gcc -std=gnu17 -O3 -march=native -Wall -Wextra -Werror -fopt-info-vec-optimized=vector.txt _editorial/locality-experiment.c -o /tmp/locality
taskset -c 0 /tmp/locality
gcc -std=gnu17 -O3 -march=native -fno-tree-vectorize -Wall -Wextra -Werror _editorial/locality-experiment.c -o /tmp/locality-scalar
taskset -c 0 /tmp/locality-scalar
```

The executed source had filename locality.c; the repository source has the descriptive name above. Each size executes seven batches per kernel, rotating order; each batch scans 16,777,216 records in total. One check/warm-up before each batch; result checked after each batch. Allocation and initialization are outside timing. Both representations remain allocated. No hardware counters, cache flush, physical power control, host isolation or conversion timing. All checksums and assertions passed.

## Native O3

```csv
records,kernel,reps,min_ns_per_record,median_ns_per_record,max_ns_per_record,checksum
512,aos_hot,32768,0.308,0.316,0.439,255384
512,soa_hot,32768,0.039,0.044,0.056,255384
512,aos_all,32768,0.857,0.878,1.099,2055605
512,soa_all,32768,0.303,0.313,0.359,2055605
65536,aos_hot,256,0.685,0.706,0.738,33419679
65536,soa_hot,256,0.069,0.071,0.161,33419679
65536,aos_all,256,0.867,0.913,1.130,267359707
65536,soa_all,256,0.714,0.762,0.781,267359707
4194304,aos_hot,4,1.983,2.005,2.540,2139087390
4194304,soa_hot,4,0.174,0.190,0.222,2139087390
4194304,aos_all,4,1.976,2.039,2.207,17112730368
4194304,soa_all,4,2.119,2.210,2.226,17112730368
```

Compiler diagnostics as captured:

```text
locality.c:19:26: optimized: loop vectorized using 64 byte vectors
locality.c:24:26: optimized: loop vectorized using 64 byte vectors
locality.c:24:26: optimized: loop vectorized using 32 byte vectors
locality.c:30:26: optimized: loop vectorized using 64 byte vectors
locality.c:30:26: optimized: loop vectorized using 32 byte vectors
locality.c:53:17: optimized: basic block part vectorized using 32 byte vectors
```

## Native O3 with tree vectorization disabled

```csv
records,kernel,reps,min_ns_per_record,median_ns_per_record,max_ns_per_record,checksum
512,aos_hot,32768,0.288,0.297,0.312,255384
512,soa_hot,32768,0.290,0.310,0.324,255384
512,aos_all,32768,0.845,0.872,0.997,2055605
512,soa_all,32768,0.933,0.956,1.035,2055605
65536,aos_hot,256,0.695,0.724,0.771,33419679
65536,soa_hot,256,0.282,0.296,0.311,33419679
65536,aos_all,256,1.112,1.147,1.194,267359707
65536,soa_all,256,1.160,1.170,1.280,267359707
4194304,aos_hot,4,1.917,2.003,2.079,2139087390
4194304,soa_hot,4,0.299,0.306,0.334,2139087390
4194304,aos_all,4,2.025,2.113,2.417,17112730368
4194304,soa_all,4,3.320,3.492,3.552,17112730368
```

Follow-up: independently inspect disassembly and rerun across physical platforms with hardware counters and full conversion cost. The article's line counts and amortization example are analytical, not measured events. The original text schematic and tables need no external image rights.
