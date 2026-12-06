# Recovery experiment

Run with `python3 _editorial/recovery-experiment.py`. Actual output from Python's SQLite 3.46.1 runtime:

```text
SQLite 3.46.1
exit retry-key local-before remote-before response remote-after stale-writes current-writes
before P42 ('intent', 1) 0 created 1 0 1
before P42-retry ('intent', 1) 0 created 1 0 1
after P42 ('intent', 1) 1 existing 1 0 1
after P42-retry ('intent', 1) 1 created 2 0 1
```

All assertions passed, including conflict rejection, effect counts and stale generation rejection. Two SQLite files represent independent transaction boundaries; child process deliberately exits with code 73. No network, broker, concurrent invocation, physical printer, timing measurement, lease clock or physical power-loss test. The deliberately unsafe new-key case demonstrates the distinction between local completion and remote effect count.
