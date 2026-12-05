---
layout: post
title: "Document generation and signing inside CRM workflows"
description: "A product architecture for connecting document lifecycle events to business records."
archive_order: 35
---

## Business problem
A proposal or agreement begins with structured business data and ends with a document whose state must be reflected in the originating record. Manual copying, disconnected templates and status reconciliation introduce avoidable work.

## Product design
The product built around pdfShield is in final testing. Its intended workflow connects reusable templates, record data, document generation, recipient routing, electronic signature requests and completed document storage. Native Salesforce package and HubSpot app experiences are product integration priorities; marketplace approval and availability are not asserted.

## Example workflow
A sales representative selects an opportunity or deal, chooses a template, reviews generated content and requests signatures. A completed workflow should associate the resulting document and status with the original record. This is an illustrative product workflow, not a verified end-to-end test result.

## Reliability
A workflow should bind a template version and input snapshot to each generated document. Delivery retries need stable request identities; callbacks must be authenticated and deduplicated. Document generation, recipient consent, cryptographic signing and trust verification remain separate responsibilities.

## Integration context
- [Salesforce AppExchange](https://appexchange.salesforce.com/)
- [HubSpot documentation on CRM agreement workflows](https://knowledge.hubspot.com/integrations/use-hubspots-integration-with-docusign)

These references establish the integration context, not compatibility or marketplace approval for pdfShield.

[ pdfShield research collection](/projects/pdfshield/).
