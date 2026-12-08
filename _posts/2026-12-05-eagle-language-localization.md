---
layout: post
title: "Localized syntax and the separation of language from execution"
description: "Historical notes on the Eagle programming language documentation."
archive_order: 1
project_year: 2016
---

The language of a computer program is not the language of a computer. A processor does not recognize English verbs, and an interpreter does not understand a conditional statement because its opening word resembles a sentence in an English textbook. The relationship between these two kinds of language is established by software. The convention of writing programs with English keywords is historically important, but it is not a necessary property of computation.

The distinction has particular significance in education. A beginner who has to learn a foreign vocabulary while learning to reason about variables, conditions and repetition is confronting two different problems at once. A language intended for teaching can choose to reduce the first burden without changing the substance of the second.

The [Eagle programming language repository](https://github.com/ilstarno/Eagle-Programing-Language) preserves an account of an attempt to address that problem in 2016. Its English README describes a BASIC-like syntax expressed in Albanian, a parser and an independent virtual machine. It identifies the source extension as .egp and the executable extension as .exf, and describes Windows as the supported platform at that time. The document also mentions an earlier intention to target the Java Virtual Machine and subsequent plans for web and mobile development.

These are statements in the historical project documentation. The surviving public material does not establish a complete grammar, executable format, runtime instruction set or the delivery of the planned platform extensions. What it does establish is the educational motivation and the direction of the design. That is enough to examine a question with a much broader significance: where should the difference between natural languages reside in a programming system?

## The boundary between syntax and meaning

A conditional statement has a computational meaning that is independent of the spelling of the word introducing it. It evaluates a condition and chooses between possible paths. A loop similarly defines repetition according to a rule. The words chosen to express these operations matter to the reader, but need not matter to their execution.

Consider a deliberately small hypothetical language with a single operation that prints an integer. An English presentation might use the word print, and an Albanian presentation might use the word shfaq. These words are examples of a design, not recovered Eagle keywords.

| Source representation | Lexical interpretation | Abstract operation |
| --- | --- | --- |
| print 12 | PRINT, INTEGER(12) | Emit integer 12 |
| shfaq 12 | PRINT, INTEGER(12) | Emit integer 12 |

A lexer recognizes the words according to a declared vocabulary. A parser consumes the resulting categories and constructs an abstract representation of the operation. The evaluator receives that representation rather than the spelling that originally produced it.

<figure class="technical-figure">
  <img src="/assets/diagrams/eagle-language-localization.svg" alt="Language frontend and execution" width="720" height="160" loading="lazy">
  <figcaption>Figure 1. The distinction between localized source, lexical analysis, syntactic structure and execution. This is a general architectural model, not a recovered diagram of Eagle's implementation.</figcaption>
</figure>

Such a separation does more than simplify translation. It defines a boundary at which the system can establish equivalence. If two programs produce equivalent abstract structures and use the same execution semantics, a difference in the words used to introduce an operation need not change its result.

There is an important limitation. Two presentations of the same language do not become equivalent just because a dictionary associates their keywords. A language may assign different grammatical roles to words, and the surrounding syntactic structure may have to change accordingly. Even the concept of a statement beginning with a particular verb is a design choice, not a universal grammatical principle.

For a small family of closely related syntaxes, a shared grammar with vocabulary substitutions can be a practical solution. For presentations with different word orders or punctuation conventions, independent grammar rules that construct the same abstract representation may be preferable. In both cases the execution contract can remain shared.

The relevant abstraction is therefore not a dictionary but a semantic interface between the frontend and the rest of the system.

## Why an independent virtual machine is a different decision

The Eagle documentation associates the transition from a Java-based direction to a separate virtual machine with the difficulty of implementing Albanian syntax. It is worth separating the historical experience described there from what the underlying platform technically requires.

Section 1.2 of the [Java Virtual Machine Specification, Java SE 8](https://docs.oracle.com/javase/specs/jvms/se8/html/jvms-1.html#jvms-1.2), describes a machine defined by a binary class-file format and execution rules rather than by the grammar of Java source. An alternative language can target it if its semantics can be expressed within the platform's constraints.

In principle, a localized language could lower its statements into JVM instructions, translate into an existing source language, interpret an abstract syntax tree directly or define its own instruction set. None of these strategies inherently requires English keywords.

The choice nevertheless has substantial consequences. Targeting an established virtual machine allows a language designer to concentrate on parsing, type rules and compilation while relying on an existing execution environment. It can also provide access to a wider library ecosystem. The difficulty is that the source language must be reconciled with the target's representation of values, method invocation, exceptions and memory.

A direct interpreter gives the designer an opportunity to implement the semantics without first translating every construct into another instruction set. That can be especially useful in teaching, where inspection of the evaluator and its state may be more valuable than execution speed.

An independent virtual machine creates a stronger architectural boundary. Its instruction set can reflect the concepts the language designer wishes to expose. It may provide a uniform model of execution even where the underlying hardware differs. But it also transfers responsibility for loading, validation, resource management and host integration to the language project.

| Execution strategy | Principal opportunity | Principal obligation |
| --- | --- | --- |
| Interpret the syntax tree | Direct correspondence with the source concepts | Define evaluation order and state clearly |
| Compile to an established runtime | Reuse execution machinery and libraries | Preserve semantics across the target representation |
| Define a separate virtual machine | Control the instruction and debugging model | Maintain the runtime, executable format and platform interfaces |

There is no general reason to identify the third approach with greater authenticity or the first with a lesser form of programming language. For an educational system, the appropriate decision follows from which abstractions the learner needs to observe and which implementation obligations the project can sustain.

The README's distinction between source and executable extensions raises a further issue. A filename convention does not define a binary format. An executable representation requires a documented interpretation of its bytes, including the boundaries of records, the treatment of unknown instructions and the conditions under which an older runtime can read newer output. A private format can be entirely appropriate, but its usefulness to future users depends on the preservation of those rules.

## Text is not a sequence of keyboard positions

A localized language cannot treat character representation as a secondary concern. Even within the Latin alphabet, a program may contain letters that do not belong to ASCII. An editor, source-control system and compiler must agree about how the text is represented.

The Albanian letter ë illustrates a subtle distinction. Unicode permits it to be represented as the single code point U+00EB or as U+0065 followed by the combining diaeresis U+0308. These representations are canonically equivalent, but their byte sequences in UTF-8 are different.

A compiler that compares the original strings byte for byte may distinguish two names that a reader perceives as identical. A compiler that normalizes identifiers before comparing them can make both representations refer to the same name. The choice should follow a documented language rule rather than the behaviour of a particular editor.

[Unicode Standard Annex #15](https://www.unicode.org/reports/tr15/) specifies normalization forms. NFC is a useful candidate for an identifier policy because it brings canonically equivalent sequences into a consistent composed representation where possible. Compatibility normalization goes further and can remove distinctions that might be meaningful to a language. The two should not be treated as interchangeable.

[Unicode Standard Annex #31](https://www.unicode.org/reports/tr31/tr31-39.html) provides guidance on identifier formation and the treatment of normalization and case. A language can define a profile that fits its grammar, but it must specify which characters it admits and how names are compared. The fact that a character is valid Unicode text does not automatically make it a valid part of an identifier.

For the hypothetical language above, suppose the designer selects NFC and case-sensitive names. A learner could declare a variable using the precomposed spelling of një and refer to it using the decomposed representation. Both forms would resolve to one name. A second declaration using the equivalent spelling would need to be treated according to the ordinary rule for duplicate declarations.

This is not an argument for normalizing an entire source file indiscriminately. String literals may contain data whose exact representation matters, such as a test of encoding behaviour. Comments and source maps may also need to retain the original text. A compiler can preserve the original spelling and source offsets while using a normalized key for identifier lookup.

## A small experiment in equivalence

The following example uses only two keyword maps and an integer operand. It isolates three properties: equivalent presentations should produce the same abstract operation; canonically equivalent identifiers should share a lookup key under the chosen policy; and literal contents should remain distinguishable when the language promises to preserve them.

| Case | Expected relation |
| --- | --- |
| print 12 and shfaq 12 | Same abstract operation |
| print 12 and shfaq 13 | Different operand |
| U+00EB and U+0065 U+0308 as NFC identifier keys | Equal |
| The same two sequences as unmodified literal contents | Different code-point sequences |
| A localized keyword inside a quoted literal | Literal data, not an operation |

The last case is particularly important. A global text replacement that substitutes every occurrence of a word cannot distinguish source syntax from data. It may change a message intended for display or alter the name of a resource. Even replacing complete words rather than arbitrary substrings does not solve that problem.

The frontend must first establish the syntactic role of the text. Only then can it decide whether the spelling participates in keyword recognition. The small accompanying executable model checks these distinctions for a deliberately restricted grammar. It does not represent the historical Eagle compiler and cannot establish its language semantics.

This is also a useful foundation for testing a larger language. Equivalent examples can be expressed using different presentations and compared after parsing. Errors should be compared by diagnostic category rather than translated prose. Execution can then be tested against independently specified expected results, because a shared parser or evaluator may itself contain a defect that affects both presentations equally.

Equivalence testing is valuable precisely because its limits are identifiable. It detects unintended differences between presentations; it does not, by itself, prove that either presentation implements the intended semantics.

## Diagnostics are part of the language experience

A person learning to program spends considerable time working with programs that do not yet compile. A compiler's error messages therefore form a significant part of the interface to the language.

It is possible to translate every reserved word and still leave a learner facing unfamiliar technical messages whenever something goes wrong. An error such as an undefined name has a stable semantic meaning, but the explanation should identify the original spelling, the location at which it occurred and, where appropriate, a related declaration.

This suggests treating diagnostics as structured data. The compiler can assign a stable error identifier and attach source ranges and relevant values. A separate presentation layer can render that information in the language chosen by the reader. Tests can verify the identity of the error and the accuracy of its source location without requiring the wording of the message to remain identical across translations.

A translation system also needs to account for grammar. Inserting independently translated fragments into a sentence may result in incorrect agreement or word order. Complete message templates are often easier to maintain than sentences assembled from translated fragments. Technical precision matters more than a mechanically literal translation.

Source positions introduce another boundary. A byte offset in UTF-8, a code-point index and a visible cursor column are not generally the same thing. An editor may use yet another coordinate system for its protocol with a language server. A compiler should retain enough information about the original source to translate between those representations accurately.

The Unicode Consortium's [Technical Standard #55, Unicode Source Code Handling](https://www.unicode.org/reports/tr55/tr55-5.html) addresses problems that arise when the representation and display of source code interact with different writing systems. Its treatment of visually similar characters, invisible formatting and bidirectional text is relevant to localized languages, particularly when code moves between editors or is reviewed by people who use different scripts.

Supporting additional alphabets is not inherently a security defect. Restricting all source text to ASCII is not a complete answer either. A more useful approach establishes explicit identifier and display rules, makes potentially misleading text visible and preserves the relationship between what the reviewer sees and what the compiler interprets.

## Education is more than changing the vocabulary

In their 2023 paper [A Framework for the Localization of Programming Languages](https://doi.org/10.1145/3622780.3623645), Alaaeddin Swidan and Felienne Hermans identify multiple dimensions of localization beyond keywords. Their framework is helpful because it treats language access as a property of the programming experience rather than as a single translation feature.

Their work postdates the Eagle repository and should not be read as a description of its design. It does, however, clarify why an educational language needs more than a localized grammar.

A beginner may understand the word introducing a loop without understanding which values change during repetition. Another learner may understand the concept but struggle with the punctuation required to express it. A third may write a correct loop and still be unable to interpret the error that occurs when its result is used elsewhere.

These are different teaching problems. A localized syntax addresses some linguistic difficulty. An execution visualization can address the difficulty of tracing state. An exercise that asks the learner to predict an outcome before running the program can address conceptual understanding. None is a substitute for all the others.

There is also a legitimate argument for introducing an internationally used programming language early. Its vocabulary is shared across documentation, libraries, courses and workplaces. A learner who eventually needs those resources must acquire the relevant terminology. A separate educational language may impose additional learning costs if the transition is poorly designed.

The alternative is not necessarily a choice between an isolated local language and an exclusively English curriculum. A system with equivalent presentations can use the learner's familiar language initially, display corresponding terminology as needed and introduce a different presentation when the computational ideas are established. The difficulty of switching then depends on the actual differences in grammar and semantics rather than on memorizing a second unrelated language.

Whether this approach produces better educational outcomes is an empirical question. A meaningful evaluation would distinguish time spent resolving syntax problems from the ability to reason about a program, explain its execution and solve unfamiliar problems without assistance. It would also consider whether the learner can transfer that understanding to a more widely used language. The existence of a translated keyword set is not evidence that such outcomes have been achieved.

## Keeping a language alive

There is a final practical consideration for languages created by small teams. Maintaining a language involves maintaining the environment in which it is useful. Libraries, examples, diagnostic messages, documentation, debugging interfaces and file formats can all evolve independently. A translation that is correct for one version of the grammar may be incomplete or misleading for the next.

A shared semantic core can reduce duplication, but localization still requires stewardship. A new operation needs a carefully chosen name in each supported presentation. Renaming a reserved word may break existing programs. Allowing several synonyms can ease migration, although it can also increase ambiguity and make a grammar harder to explain.

Language selection should be explicit in the source or its compilation configuration rather than inferred from the computer's current display language. The same file must not acquire different meanings merely because another developer opens it on a machine configured for a different country. A source file is part of a reproducible computational artifact, even when the interface used to edit it is personalized.

An educational environment can therefore be local in presentation while remaining portable in its contracts. It can retain original source spelling for human readers, specify equivalent internal representations for the compiler and keep execution independent of the interface language. It can welcome a learner in familiar terms without making subsequent participation in a wider technical community unnecessarily difficult.

Eagle's surviving documentation records an educational ambition and a historical architectural direction. Its wider interest lies in the distinction it invites us to examine. Programming is the construction of precise descriptions of processes; the human vocabulary used to express those descriptions is a design decision. Preserving that distinction allows a language to serve the people who learn and use it without compromising the rigour of what it computes.
