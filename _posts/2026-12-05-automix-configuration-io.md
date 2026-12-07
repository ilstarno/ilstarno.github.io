---
layout: post
title: "Configuration files as a persistence boundary"
description: "An examination of file encoding, concurrent access and durability in Automix."
archive_order: 4
project_year: 2019
---

A configuration file is often regarded as the simplest part of an application. It contains names and values, it can be edited with a text editor, and it requires neither a database server nor a specialized administration interface. Yet the moment an application writes that file, its responsibilities become surprisingly similar to those of a small database. It must preserve meaning across serialization, establish a consistent view for readers and decide which state survives an interruption.

The file interface in the historical [Automix source](https://github.com/ilstarno/automix/blob/HEAD/Automix/ini_parse/ini_parser.cs), created in 2019, provides a useful example. Its separation of file access from parsing is a sensible design decision. The interesting questions arise at the boundary between those responsibilities, not from the syntax of INI files itself.

## A small interface with several contracts

The class FileIniDataParser delegates the interpretation of text to its inherited stream parser. ReadFile opens the requested file for reading with FileShare.ReadWrite, constructs a StreamReader and invokes ReadData. WriteFile opens a FileStream with FileMode.Create and passes a StreamWriter to WriteData. Scoped disposal ensures that the streams are closed as control leaves their respective blocks.

These operations establish resource lifetimes, but they do not by themselves establish the integrity of a configuration update. In particular, closing a stream and committing a new configuration are different concepts. The first concerns a resource owned by the current process; the second concerns the state that another process or a subsequent execution can observe.

The file adapter has at least four independent obligations.

| Obligation | Question |
| --- | --- |
| Representation | Do the written bytes preserve the intended values? |
| Visibility | Can a reader observe an incomplete update? |
| Concurrency | Can one writer silently overwrite another writer's changes? |
| Durability | Which state survives an interruption? |

A failure in any of these dimensions can produce a valid-looking configuration with unintended meaning. This is why successful parsing is insufficient as a general definition of persistence correctness.

## Encoding is part of the data model

The default read overload selects ASCII, while the write overload selects UTF-8 when no encoding is supplied. StreamReader can recognize certain byte-order marks, which may compensate for that asymmetry when a suitable marker is present. The source does not establish that every input file was written through this interface or that the same runtime and encoding options were used throughout its lifetime.

Consider an illustrative value containing the character ë. In UTF-8 its representation is the two bytes C3 AB in hexadecimal. Those bytes are not ASCII characters. An ASCII decoder cannot recover the intended character from them simply by treating each byte independently. Depending on the decoding policy, the operation may fail or substitute replacement characters.

This is not a problem specific to Albanian or to European languages. Paths, user-defined labels and externally assigned identifiers may contain characters outside ASCII regardless of the language of the application's interface.

A persistence contract can express the requirement as a round-trip property: decoding the result of encoding a supported value should recover that value. But a structured document adds further requirements. The serializer and parser must agree on line endings, delimiters, escaping, comments, duplicate keys and the representation of empty values.

The strongest reasonable contract depends on the role of the file. For an application-generated file, preserving the structured configuration may be enough. For a human-maintained file, preserving comments, ordering and formatting may also be important. A parser can preserve every key and value while still destroying the explanatory notes that make the file maintainable.

These are two different notions of equivalence, and an interface should not silently substitute one for the other.

## Successful parsing is not successful validation

A configuration parser can establish that a value exists and conforms to the document grammar. It cannot necessarily establish that the value is meaningful to the component that consumes it.

Imagine a service with a minimum and maximum worker count. Both values may be valid integers while the minimum exceeds the maximum. A port may be represented correctly as an integer but fall outside the supported range. Two independently valid paths may refer to the same resource when the application requires them to remain separate.

The distinction between syntactic and semantic validation determines where an update should become visible. Parsing a new configuration and installing it immediately, before checking relationships among values, can replace a functioning system with a syntactically valid but operationally unusable one.

A more defensible architecture constructs a candidate configuration, validates its internal relationships and prepares any resources necessary for activation. Only after these steps succeed does it replace the previously active state. This is a recommendation for a persistence interface; it is not a claim that the historical Automix parser implements such an activation protocol.

## Sharing and snapshots

The read path's FileShare.ReadWrite argument is a statement about permitted access, not a guarantee of immutable content. The [Microsoft FileShare documentation](https://learn.microsoft.com/en-us/dotnet/api/system.io.fileshare) defines the access-sharing flags. Compatibility also depends on the other handles involved and the platform's implementation.

Suppose a writer changes a file containing two related settings. A reader that consumes a buffered stream while that file is being modified could obtain one setting from the previous state and another from the new state. Even if neither individual setting is corrupted, the pair may never have belonged to an authorized configuration.

Preventing this requires an invariant stronger than the absence of simultaneous calls to a particular parser. A reader should observe a complete published generation. That can be achieved by coordinating access, by reading an immutable generation or by using a replacement protocol with appropriate platform guarantees.

A mutex inside a process is sufficient only if every relevant participant belongs to that process and respects the mutex. It cannot automatically coordinate an external editor, a second application instance or an administrative script. File-based coordination similarly requires an agreed protocol among participants. The scope of synchronization must match the scope of ownership.

## The destructive interval

The historical write interface opens its destination with FileMode.Create. The [FileMode documentation](https://learn.microsoft.com/en-us/dotnet/api/system.io.filemode) specifies that an existing file is overwritten through truncation. Once this operation succeeds, the previous contents are no longer protected by the write procedure itself.

Consider an original configuration O and its intended replacement N. A simplified execution has the following possible interruption points:

| Interruption point | Direct overwrite | Prepare then replace |
| --- | --- | --- |
| Before opening the destination | O | O |
| After truncation or temporary-file creation | Empty destination | O |
| During serialization | Partial N | O |
| After successful publication | N | N |

This is an analytical comparison of namespace visibility under a successful atomic replacement contract, not a crash test or a promise about the state of a disk after power failure.

Preparing a complete candidate elsewhere changes the failure boundary. Serialization can fail without destroying the currently published file. The candidate can also be parsed and validated before activation. The operation that makes it visible becomes a distinct commit step.

On Linux, [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html) describes atomic replacement of an existing destination name in supported circumstances. An already-open descriptor can continue to refer to the previous object. This permits a useful separation between the identity of an open file and the name through which new readers discover the current generation.

However, transferring that reasoning to Windows or a network filesystem without examining its actual contract would be a mistake. A replacement may be rejected because of open handles or permissions. A move between filesystems may require a different operation. The application should establish its supported conditions and report failure explicitly instead of treating a fallback copy as equivalent to atomic publication.

## Atomic visibility is not durability

The distinction becomes more important when the interruption is not merely a process exception. A successful return from a write operation can leave data in several layers of buffering. Stream disposal, file-data synchronization and persistence of directory changes are separate steps.

The Linux [fsync(2) documentation](https://man7.org/linux/man-pages/man2/fsync.2.html) explicitly distinguishes synchronization of a file from persistence of its containing directory entry. A typical local-filesystem replacement protocol therefore prepares a temporary file in the destination directory, synchronizes its contents, renames it and synchronizes the directory, subject to the actual filesystem and device contract.

The ordering is not decorative. If an application publishes a name before ensuring the data it references can survive the relevant failure, a restart may discover a name whose associated contents are incomplete.

Pillai and colleagues' [2014 OSDI research on crash-consistent applications](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/pillai) demonstrates why these assumptions require careful treatment: persistence behaviour varies across filesystems and configurations. Their investigation provides a broader systems context for a problem that can appear trivial at the level of a configuration API.

No conclusion about Automix's behaviour after physical power loss follows from inspecting its C# file adapter. Such a conclusion would require testing the particular runtime, filesystem, storage device and update procedure.

## Two writers and a valid lost update

Even perfect replacement of individual files does not make a read-modify-write operation transactional. Consider two writers reading the same original configuration, containing X=0 and Y=0. The first changes X to 1; the second independently changes Y to 1.

| Event | Published configuration |
| --- | --- |
| Both writers read | X=0, Y=0 |
| First writer publishes | X=1, Y=0 |
| Second writer publishes its earlier snapshot | X=0, Y=1 |

Every published file is complete. Every value parses correctly. Nevertheless, the first update has been lost.

The problem cannot be resolved by a stronger checksum or a more reliable serializer. It concerns the relationship between a candidate update and the generation from which it was derived.

A serialized writer protocol can prevent concurrent read-modify-write operations. An optimistic alternative associates each generation with a version identifier and rejects a candidate when its expected generation no longer matches the published state. The comparison and publication must themselves be coordinated; separately checking a version and then replacing a file reintroduces the race.

Automatic merging is another option, but only where the semantics of the fields permit it. Updates to unrelated preferences may be mergeable. Updates to values participating in a shared constraint may require renewed validation or explicit conflict resolution. The representation alone does not determine which merge is correct.

## Error handling and recovery

ReadFile rethrows IOException and wraps other exceptions in ParsingException. That preserves the original exception as an inner cause for the wrapped path, but the outer classification does not necessarily identify the exact stage that failed. For example, an error opening the file can arise before parsing begins. The read and write paths also differ in their validation of empty and null path arguments.

A modern persistence interface benefits from separating failures according to the action a caller can take. An absent configuration may justify a documented first-run initialization. A malformed configuration may require correction or recovery. A permissions error requires a different intervention. An uncertain result after a publication attempt may require rereading the authoritative state rather than blindly repeating the operation.

Defaults deserve particular care. Starting with a default configuration after a failed read can be appropriate when no configuration has ever existed. Silently substituting defaults for an inaccessible or damaged existing configuration can change system behaviour in ways that are difficult to diagnose.

The same distinction applies to temporary files discovered after an interruption. Their existence establishes that an operation may have started, not that it was authorized for publication. Automatically promoting the newest temporary file based on its timestamp is not a substitute for a defined recovery protocol.

## What would establish correctness?

Testing should begin with a stated contract, not merely a collection of successful reads and writes. Encoding cases should include non-ASCII values, explicitly selected encodings and marked and unmarked UTF-8. Structured round trips should account for duplicate keys and empty values according to the parser's documented grammar.

Interruption testing should distinguish exceptions before publication, process termination during serialization and failures during the commit step. Concurrent tests should examine both reader visibility and conflicting writer updates. Platform-specific durability testing is a separate exercise from ordinary unit testing.

These obligations are also useful when deciding whether a file is the appropriate persistence mechanism at all. A single configuration generation with infrequent edits may not justify the complexity of a database. A workload requiring frequent concurrent modifications, transactional relationships and detailed recovery history may benefit from an established transactional store instead.

The enduring lesson of the Automix file adapter is that a clean separation between parsing and file access creates a place where these contracts can be implemented and tested. It does not eliminate the need to define them. A configuration file is small, but the state transition it represents can govern the behaviour of an entire application.
