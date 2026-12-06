# Reservation decision model

Run with `node _editorial/mvcc-model.cjs`. The JavaScript function was executed during editorial validation; all assertions passed. No Oracle instance or SQL execution was used. Each session reads then conditionally commits; the guard checks current capacity within the atomic commit transition. No lock queues, aborts, retries or network are modeled.

| Order | Historical check | Shared guard |
| --- | ---: | ---: |
| AR AC BR BC | 10 | 10 |
| AR BR AC BC | 11 | 10 |
| AR BR BC AC | 11 | 10 |
| BR AR AC BC | 11 | 10 |
| BR AR BC AC | 11 | 10 |
| BR BC AR AC | 10 | 10 |

Four of six histories violate the maximum of ten under the historical check; zero under the guard. All guard outcomes are ten. Counts are not probabilities or performance results.
