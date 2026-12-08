---
layout: default
title: pgShield
description: PostgreSQL security.
---
# pgShield

pgShield concerns the security boundary around PostgreSQL. Its focus is the relationship between connection admission, database privileges, and the evidence available when an application accesses data. These are distinct responsibilities; securing one does not automatically secure the others.

## Where the boundary belongs

A database connection is not a grant of authority over every object in a database. PostgreSQL selects an authentication rule from its host-based authentication configuration, then evaluates privileges within the database. A service that is permitted to connect may still have no legitimate reason to alter a schema or read another application's tables.

Row security introduces a further distinction. Once enabled, it can limit ordinary row access to a policy-defined subset. But table ownership, superuser authority and roles with bypass privileges change the meaning of that protection. The role used by a migration tool should therefore be considered separately from the role used for routine application requests.

| Question | Relevant control |
| --- | --- |
| Can this client establish a connection? | Connection admission and authentication |
| Can this identity operate on this object? | Database roles and object privileges |
| Which records may this identity access? | Row policies and application authorization |
| What happened during an investigation? | Appropriately scoped audit evidence |

## Observing without exposing

Query visibility presents a different problem. A statement log can be useful for investigating changes, but statement text and parameters can themselves contain confidential information. The amount of captured detail should follow the investigation's purpose rather than a presumption that all activity must be retained. A log of an attempted operation also does not by itself establish that the associated transaction committed.

A security design should account for pooled connections, changes of role, transaction boundaries and failures of the observation layer. It should make clear which decisions are enforced by PostgreSQL itself and which require an application or an intermediary. The database remains responsible for the permissions that it enforces even when a separate layer observes its traffic.

## Design references

The PostgreSQL manual provides the relevant baseline for [connection admission](https://www.postgresql.org/docs/18/auth-pg-hba-conf.html), [row security](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) and [logging configuration](https://www.postgresql.org/docs/18/runtime-config-logging.html). These describe PostgreSQL capabilities, not a pgShield release inventory.

For the related question of transaction visibility, see [Oracle and multiversion concurrency](/blog/oracle-mvcc/) and [database write-ahead logging](/blog/database-write-ahead-log/).

[All projects](/projects/)
