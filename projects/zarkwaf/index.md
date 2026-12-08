---
layout: default
title: ZarkWAF
description: Web application security and request inspection.
---
# ZarkWAF

ZarkWAF concerns the inspection of HTTP traffic at an application boundary. The central problem is not simply identifying suspicious text. An intermediary must understand the request in a way that agrees with the application receiving it, and its policy must remain useful under ordinary traffic as well as during an incident.

## Interpretation before inspection

An HTTP transaction passes through several layers: a connection, protocol parsing, routing, content decoding and application interpretation. A decision made against one representation may not apply to the representation subsequently consumed by the origin.

The HTTP/1.1 specification treats consistent message framing as a security requirement. Intermediaries and origins must agree on where each request ends. Rejecting ambiguous framing is a protocol responsibility rather than a substitute for application-level security rules.

Once a request has been parsed, the inspection policy needs to distinguish an invalid protocol message from a valid message that an application should reject. A syntactically valid request can still violate an access policy, while unusual text can be perfectly legitimate in a search or document submission.

## Detection and enforcement

| Decision | Evidence required |
| --- | --- |
| Protocol acceptance | Consistent framing and bounded parsing |
| Inspection result | Identified rule, inspected field and policy version |
| Authorization | Application identity and resource permissions |
| Operational recovery | A defined response to unavailable or overloaded inspection |

A useful policy explains why it reached its decision. The [OWASP Core Rule Set documentation](https://coreruleset.org/docs/2-how-crs-works/2-1-anomaly_scoring/) illustrates one established approach in which detection rules contribute to a score and blocking is a separate decision. This separation permits policy evaluation without treating every individual match as a conclusive finding.

Operationally, the relevant trade-off is between missed harmful requests and disruption of legitimate work. Threshold changes and exceptions need evidence from representative traffic, narrow scope and a review mechanism. Inspection also consumes time and memory; limits on body handling and resource use belong in the security design itself.

A gateway is not the final authority on whether a user may read or modify an application record. That decision belongs to the application and its data layer. The purpose of boundary inspection is to reduce exposure without making those responsibilities disappear.

## Design references

[RFC 9112, HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html), particularly sections 6 and 11, describes framing and its security implications. The [Fasty HTTP boundaries essay](/blog/fasty-http-boundaries/) considers the related problem of parser state and resource lifetime. These references establish the design context rather than a claim of implemented ZarkWAF features.

[All projects](/projects/)
