---
layout: post
title: "Framing and transaction boundaries in peripheral protocols"
description: "Protocol engineering notes associated with the 2016 ccTalkPlusPlus repository."
archive_order: 2
project_year: 2016
---

A program can exchange perfectly well-formed messages with a peripheral and still misunderstand what the peripheral has done. The distinction is easily overlooked when the communication interface is described by a handful of functions for sending commands and reading replies. Those functions are useful, but their success does not necessarily mean that the operation they represent has succeeded.

The [ccTalkPlusPlus repository](https://github.com/ilstarno/ccTalkPlusPlus) dates from 2016. Its surviving README identifies a C++ implementation of ccTalk, a serial communication protocol used in peripheral equipment. It is a modest historical record: the README establishes the intended subject of the project, while the protocol specification provides the evidence for the engineering discussion that follows. The distinction matters because it would be misleading to reconstruct an implementation from its name.

Peripheral protocols offer an unusually tangible way to study a problem that also arises in distributed software. There is a difference between receiving a representation of an event, accepting that representation as a legitimate message and establishing that an operation in the external world has actually occurred. Each transition requires knowledge that the preceding layer may not possess.

## The boundaries that a transport cannot see

A serial port makes bytes available to a program. Its driver does not generally know the syntax of the application protocol. A successful read may deliver a whole message, only its beginning or the end of one message followed by the beginning of another. The segmentation visible to the program depends on buffering, scheduling and the particular transport interface.

The Linux [read(2) manual](https://man7.org/linux/man-pages/man2/read.2.html) explicitly permits reads shorter than the requested size. The [termios interface](https://man7.org/linux/man-pages/man3/termios.3.html) provides additional controls over terminal input, including the conditions under which noncanonical reads return. Neither interface promises that the returned bytes correspond to an application message.

Consequently, a decoder's state must outlive an individual read. A message cannot be discarded simply because the current buffer ends before its final byte. Nor should the decoder report success because the most recent operation returned a nonzero number of bytes.

A useful definition of correctness is independent of any particular operating system: given an identical valid byte stream, dividing that stream into different receive buffers should not change the sequence of decoded messages. This property makes the application resilient to changes in buffering without requiring the transport to know the application's grammar.

<figure class="technical-figure"><img src="/assets/diagrams/cctalk-protocol-boundaries.svg" alt="Serial input passes through framing and validation before transaction dispatch" width="720" height="180" loading="lazy"><figcaption>Figure 1. Transport, frame interpretation and application transactions have different responsibilities.</figcaption></figure>

## The grammar and the extent of a message

The [ccTalk Generic Specification, issue 4.7](https://cctalktutorial.wordpress.com/wp-content/uploads/2017/10/cctalkpart1v4-7.pdf), section 7, describes a basic packet format with a one-byte data-length field and a simple additive integrity check. The fixed portion occupies five bytes, so a payload of N bytes yields a packet of N + 5 bytes in that format. The specification also describes CRC and encrypted forms; their fields cannot all be interpreted as though they belonged to the basic format.

This distinction illustrates why framing is more than locating the beginning and end of an array. The decoder needs a contract identifying the format in use. An integrity check should be applied to the intended representation, and fields should be interpreted according to that representation rather than according to whichever interpretation happens to accept the incoming data.

The basic packet length has an upper bound of 260 bytes because the length field can represent at most 255 payload bytes. That is a property of the specified representation, not a universal statement about all possible receive buffers. One buffer can contain multiple packets. Conversely, a decoder may retain only a portion of one packet while waiting for further input.

Bounds make the memory requirements of a decoder easier to reason about. They do not eliminate the need for a policy about queued messages, outstanding requests or diagnostic records. A program with a bounded packet buffer but an unrestricted queue of completed messages can still exhaust its resources.

## Testing the independence of framing from reads

An abstract record format is enough to demonstrate the segmentation problem without involving peripheral-specific commands. Consider a stream of eight bytes in which each record begins with its payload length. The three records below contain two, zero and three payload bytes respectively.

| Input segmentation | Complete payloads recovered |
| --- | --- |
| All eight bytes in one read | [10, 20], [], [30, 40, 50] |
| One byte per read | [10, 20], [], [30, 40, 50] |
| First three bytes, then one byte, then four bytes | [10, 20], [], [30, 40, 50] |

There are seven possible cut positions between eight consecutive bytes. Every cut can independently be present or absent, giving 2⁷ = 128 partitions of the same stream into nonempty contiguous chunks. The accompanying finite example in the editorial evidence record evaluates all of them against an independently specified expected output. An additional truncated-input case confirms that an unfinished record does not become a completed one.

The example deliberately models a simpler grammar than ccTalk. It isolates the transport segmentation property rather than claiming to establish compliance with the peripheral specification. Its value is that the expected result can be checked without knowing anything about a device.

A real decoder would also require tests for its integrity mechanism, the permitted message forms, incomplete input at disconnection and recovery following damaged data. Those are additional obligations, not details that can be inferred from the result of the finite example.

## Three kinds of validity

The fact that a decoder produces a message does not make that message relevant to the application. Consider an interface between a controller and an instrument that supports reading a measurement and changing an operating setting.

A structurally valid message may belong to a different kind of operation than the one the controller is waiting for. A response may contain a measurement where the controller expects confirmation of a changed setting. A message may also be consistent with a previously issued request rather than the current one.

It is useful to separate three questions.

| Layer | Question |
| --- | --- |
| Representation | Is this a complete message in the configured format? |
| Protocol context | Is it a permissible response in the current communication state? |
| Application state | Does it establish the result the application needs? |

Integrity validation belongs primarily to the first question. The simple additive check described in the specification is an error-detection mechanism, not evidence of the identity or authority of a sender. Security requirements must be considered separately, including the capabilities and supported protection mechanisms of the actual equipment.

The second question concerns causality and context. A valid response is not automatically a response to the most recent operation. It is only evidence to be interpreted according to the conversation that produced it.

The third question may require information that is not carried in an acknowledgment. For example, accepting a request to change a setting and confirming that the setting has become effective are distinguishable events. Whether a particular instrument exposes that distinction depends on its documented command semantics.

## The uncertain outcome

One of the most consequential design choices in a communication library is the meaning it gives to a timeout.

Imagine an abstract instrument that increments an internal test counter in response to an operation. The controller sends the request but receives no reply. There are at least two possible histories. In one, the request was never delivered and the counter is unchanged. In the other, the instrument performed the operation but the reply did not arrive.

From the controller's immediate observation, these histories are identical.

| Hidden history | Effect occurred? | Reply observed? |
| --- | --- | --- |
| Request did not reach the instrument | No | No |
| Instrument completed the request; reply was lost | Yes | No |

There is no rule based exclusively on the missing reply that can distinguish the two histories. Retrying in the first case may complete the intended operation; retrying in the second can produce an additional effect. Declining to retry avoids the additional effect in the second case but leaves the first incomplete.

This is an information problem, not simply a choice of timeout duration. A longer wait may reduce some premature decisions, but it cannot establish a fact that is no longer observable through the available interface.

The distinction is familiar from Saltzer, Reed and Clark's 1984 paper, [End-to-End Arguments in System Design](https://doi.org/10.1145/357401.357402). Their discussion of duplicate suppression explains why reliability at a communication layer does not necessarily resolve duplicate actions originating in an application's own recovery procedure. A recovery decision may depend on the meaning of an operation, which the lower layer cannot infer.

For the controller, a useful outcome vocabulary must therefore include uncertainty. Successful completion, explicit rejection and an indeterminate result should not all be collapsed into a Boolean. The application can then select a recovery procedure appropriate to the actual operation and its documentation.

## Designing for reconciliation rather than blind repetition

An interface can support operations whose repetition is harmless under clearly stated conditions. Reading a current measurement is a different proposition from initiating a state transition. Even a nominal read might have side effects in a particular protocol; the library cannot decide on a general retry policy merely by naming a method read.

An operation that replaces a setting with a specified value is also conceptually different from one that modifies the value relative to its previous state. Repetition of the former might yield the same final setting, whereas repetition of the latter need not. Yet final equality alone does not guarantee equivalence: a device could perform a physical action on every request even when the resulting setting is identical.

For equipment capable of reporting its authoritative state, reconciliation may provide the missing evidence. The controller can compare that state with its recorded intention and determine which recovery paths are justified. This depends on the observability and consistency guarantees of the equipment, not simply on the existence of another command.

Where the equipment supplies no reliable means of resolving an uncertain outcome, the responsible interface should preserve that uncertainty and invoke the appropriate supervised recovery procedure. An application cannot manufacture stronger guarantees by assigning a transaction identifier locally if the other endpoint has no corresponding mechanism for recognizing it.

A durable local record still has value. It can establish what the controller intended to do, what it observed and which decisions it made. It cannot, on its own, establish every fact about a separate device. The difference between evidence of intent and evidence of completion should remain visible in the data model.

## Ownership in a C++ communication library

The separation of concerns has consequences for the programming interface. A transport object owns the native handle and the operations necessary to release it. A decoder owns incomplete receive data and the state necessary to interpret the configured representation. A transaction coordinator owns the association between validated responses and pending requests.

These lifetimes are related, but they are not interchangeable. Closing a transport invalidates the ability to receive further bytes from that connection. It does not necessarily settle the application status of an operation already sent. Clearing the decoder after reconnection does not erase an uncertain action at the remote endpoint.

A C++ interface can use scoped resource ownership to make closure deterministic. It should also define whether moving an object transfers responsibility for pending work, whether callers may use it from multiple threads and which callbacks are permitted during destruction. Otherwise, apparently simple operations can introduce races between receive completion, cancellation and release of the underlying handle.

Cancellation deserves particular care. Cancelling a local wait is a request about local resources and control flow. Unless the device protocol explicitly provides a confirmed cancellation mechanism, it is not equivalent to cancelling the external operation. Keeping those states separate is important in any application where the physical consequence matters.

## What a meaningful verification program would establish

A useful verification program can be organized according to the knowledge required at each boundary. Transport tests establish that short reads, interrupted operations and disconnections are handled according to the operating-system contract. Decoder tests establish deterministic interpretation, bounded storage and the correct distinction between incomplete and invalid input.

Transaction tests require a model of the responding endpoint. They should include delayed replies, explicit rejection, cancellation and uncertain outcomes. The expected results are determined by documented operation semantics, rather than by a blanket policy for retries.

A physical integration test adds another class of evidence. Equipment configuration, supported protocol variants and actual hardware behaviour are relevant to the conclusion. Testing belongs in an authorized laboratory with a documented recovery procedure and safe equipment state. Simulated communication alone cannot establish the physical effects of an operation.

The surviving public material for ccTalkPlusPlus is enough to identify the historical project and motivate these questions. It does not preserve the C++ implementation or its test results. The finite example establishes one narrow property of an abstract decoder; it is not a claim about the behaviour of that historical library.

The deeper significance of peripheral communication lies in the boundary between the computational state of the controller and the state of the equipment it operates. A robust program should represent the difference between what it requested, what it received and what it can establish. Good protocol design makes those distinctions explicit, rather than concealing them behind a convenient return value.
