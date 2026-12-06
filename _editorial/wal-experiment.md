# WAL experiment

Run `python _editorial/wal-experiment.py`. Temporary files only; no external database.

Observed with SQLite 3.46.1:

```text
SQLite 3.46.1
uncommitted page 4096 WAL bytes 4152 frames (page,commit size) [(2, 2)] recovered ([(1,)], 'ok')
committed page 4096 WAL bytes 8272 frames (page,commit size) [(2, 2), (2, 2)] recovered ([(1,), (2,)], 'ok')
prefix 32 recovered ([], 'ok')
prefix 4152 recovered ([(1,)], 'ok')
prefix 8271 recovered ([(1,)], 'ok')
prefix 8272 recovered ([(1,), (2,)], 'ok')
reader before [(1,)]
reader after writer commit [(1,)]
passive checkpoint pinned (0, 2, 1)
passive checkpoint released (0, 2, 2)
reader fresh [(1,), (2,)]
```

Process exit leaves kernel and device caches intact. Prefix truncation is a controlled artificial file-copy fault, not an observed power-loss outcome. Page size can vary on another build. No latency or throughput benchmark was run. See primary source references in the article.
