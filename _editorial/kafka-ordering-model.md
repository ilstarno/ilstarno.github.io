# Kafka ordering finite model

Run `node _editorial/kafka-ordering-model.cjs`. The model was executed as JavaScript in the editorial tool environment, not against a Kafka cluster. Three consecutive delivered offsets; every permutation of durable completions; interruptions at each prefix including zero and all completed. The routing model uses uniform integer residues for illustrative modulo routing. These counts are exhaustive for the defined finite state space, not empirical failure rates.

Observed output (all assertions passed):

```json
{
  "cases": 24,
  "unsafeMax": 8,
  "unsafePrefix": 0,
  "moved": 16,
  "hashes": 24,
  "addThenScale": 26,
  "scaleThenAdd": 23
}
```
