# Editorial redevelopment checklist

Internal working record; not website content. The static Astro build reads `_posts` and selected pages/content assets; this record is outside `public` and the published `dist` tree. Do not count a revision as fully complete until source claims, links, visual rights, prose, build and publication have been checked. Preserve URL and front matter. Update each row after substantive work; do not reset completed research. The original collection has 76 articles plus the requested Donation of Constantine essay. Existing redirects are included to preserve access. Astro source candidates inventoried below; each needs review for visitor-facing text, metadata or generated public content.

Owner-directed scope adjustment: Commodo AI and pdfShield engineering work is reported complete by the owner. Retain previous evidence statuses separately; focus further editorial effort on other articles and public pages. Do not treat owner-reported engineering completion as independent editorial verification.

## Articles (77)

| File | Review status |
| --- | --- |
| `_posts/2026-12-05-anna-komnene-dyrrhachium.md` | CI passed (47729014360); substantial rewrite; Dawes Alexiad IV–VI and XIII selected passages, Loud William of Apulia pp. 50–56 and 60 (page images 56 and 60 inspected), Madden/Frankopan abstracts, Theotokis chapters 6–7 summaries, Angold summary, Gutteridge/Hoti/Hurst extract, INA harbor project and Archaeological Reports Durrës section consulted. Original source-comparison and chronology tables. Existing mosaic credit/CC BY-SA 3.0 verified against Commons and ArticleVisual attribution. Full Greek critical edition, Latin original, complete modern studies, independent rendering and new CI outstanding. |
| `_posts/2026-12-05-anna-komnene-first-crusade.md` | CI passed (47735194765); substantial rewrite; Dawes Alexiad X.9, XI.1–6, XI.9 and XIII selected passages; Krey Gesta selections 4–8 and 12, Turpin Latin 9.27.2 and introduction, Bernold 1095 Latin excerpt, Urban II Flanders letter, Harris review extract, France chapter summary, Neocleous 2025 abstract and selected HTML extracts, Lilie chapter abstract consulted. Original comparative claims table; no matching cover/media registry entry or imported images. Full Greek critical edition, complete modern studies, broader Armenian/Syriac/Arabic sources, new CI and live rendering remain outstanding. |
| `_posts/2026-12-05-anna-komnene-historian.md` | Substantial rewrite expanded with evidence analysis; Dawes Preface I–III, Book XIII Devol provisions, XIV VII (research methods), XV final illness and succession checked; Cambridge Neville 2012 chapter and Oxford 2016 abstract, Sinclair 2014 abstract checked. Added direct section links and competing source interpretations. No matching media registry entry or body image. Full Greek critical edition, direct Zonaras/Choniates/Tornikes testimony, complete Oxford/Sinclair texts and live rendering outstanding; CI passed (47655145807). |
| `_posts/2026-12-05-anna-komnene-succession.md` | CI passed (47742324348); substantial rewrite; Dawes Alexiad XV.11, Choniates Greek opening of John's reign including separate 1119 accusation, Jordan Kecharitomene typikon chapters 79–80 (p. 709 image checked), Gautier edition record, Neville 2012 chapter, Neville 2016 chapter abstract, Katakura 2008 abstract, Lau 2022 and Museum of Byzantine Culture BN 227 catalogue consulted. Original authority comparison table; no imported imagery or matching media registry entry. Direct Zonaras/Tornikes/Syriac editions, full Katakura and Oxford texts, Greek critical edition and new CI/live rendering outstanding. |
| `_posts/2026-12-05-apache-kafka-ordering.md` | Substantial rewrite; versioned Kafka 4.1 design, producer/consumer configuration, Java client API and topic modification documentation plus KIP-98 checked. Original tables and executable finite model: 24 interruption cases, 8 unsafe maximum-offset commits versus 0 unsafe prefix commits; 16 of 24 modulo residues remapped. Model assertions passed; no Kafka cluster or integration test conducted. Broker/client failure injection, independent reproduction and live rendering outstanding; CI passed (47643598230). |
| `_posts/2026-12-05-automix-configuration-io.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-borders-and-the-mobility-of-work.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-cctalk-protocol-boundaries.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-commodo-ai-retrospective.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-bandwidth-budget.md` | CI passed (47722777055); Substantial rewrite; Roofline section 3, GGML Q4_0 definition, Leviathan ICML 2023 algorithm 1 and section 3.1 (page image checked), Chen/FlashAttention/Shazeer publication abstracts, Commodo pinned planner.zig inspected. Independent analytical model executed with 16 assertions; distinguishes 13.5 GB codes vs 15.1875 GB blocks, acceptance-dependent traffic, correlated prefix example and 1 GiB synthetic cache. Original SVG at existing URL. Source/output in `_editorial/bandwidth-model.cjs` and `_editorial/bandwidth-model.md`. No device measurements. Full remaining papers, pinned GGML revision, model tensor manifest, hardware tests and CI/live verification outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-bounded-tensors.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-cache-checkpoints.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-consumer-device-models.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-durable-evidence.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-hybrid-memory.md` | CI passed (47716145686); substantial rewrite; Commodo dev memory-plan source and test fixtures inspected, Ainslie EMNLP 2023 record, Mistral 7B section 2, Gemma 2 sections 2/5 and PagedAttention sections 4/7 checked. Independent JavaScript BigInt model executed with 32 assertions; fixture occupied 301989888 bytes, reserved 385875968 bytes, total 389709984 bytes. Source and evidence in `_editorial/hybrid-memory-model.cjs` and `_editorial/hybrid-memory-model.md`. Original schematic replaces existing figure at same URL; no third-party artwork. Full GQA paper, Zig tests, device allocation, numerical cache equivalence, CI/live rendering outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-learned-controller.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-masked-generation.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-memory-pools.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-model-layout.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-ordered-projection.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-prepared-execution.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-repeated-layers.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-speculation.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-storage-residency.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-commodo-vector-kernels.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-compiler-ssa.md` | Substantial rewrite; LLVM LangRef phi/select, UB manual, MemorySSA, Brown technical report record and Alive2 publication abstract checked; original graph and examples; three-function Clang 17 O2 experiment and LLVM 20 verifier check executed; reproducibility record in `_editorial/ssa-experiment.md`. Full Cytron/Alive2 papers, additional illustrative IR checks and publication verification outstanding. |
| `_posts/2026-12-05-constantine-and-the-eastern-empire.md` | Substantial rewrite; primary toleration texts, Eusebius III–IV, Zosimus II.30, museum object record, council canons and scholarly abstracts checked; Eusebius II and complete restricted scholarship, visual rights and new deployment require verification. Original chronology table included. |
| `_posts/2026-12-05-constraint-solver-results.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-cpu-cache-locality.md` | Substantial rewrite; Roofline technical report section 3, Intel layout and alignment guidance and GCC optimization documentation checked. Actual GCC 14.2.0 four-kernel benchmark at three sizes with and without tree vectorization; all checksums verified, elapsed time ranges and diagnostics in `_editorial/locality-experiment.md` with executable C source. Original schematic and tables; no third-party imagery. Hardware counters, conversion timing, independent rerun, disassembly and CI/live verification outstanding. |
| `_posts/2026-12-05-database-write-ahead-log.md` | Substantial rewrite; ARIES pp. 96–97, 111–112, PostgreSQL 17 WAL reliability/configuration, SQLite WAL and file formats checked. Actual SQLite 3.46.1 process-exit, truncated-prefix and reader/checkpoint experiments executed; script and observed results in `_editorial/wal-experiment.py` and `_editorial/wal-experiment.md`. Original tables; no third-party imagery. Full ARIES paper and physical power-loss testing not completed; deployment and remaining verification outstanding. |
| `_posts/2026-12-05-democracy-and-the-slow-machine.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-eagle-language-localization.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-electric-cars-and-industrial-power.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-elevatekit-resource-ownership.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-energy-is-not-just-electricity.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-engineering-beyond-technology.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-europe-and-the-cost-of-fragmentation.md` | CI passed (47764131572); substantial rewrite; TFEU Art 26, Services Directive Arts 5–8 and 16, Procurement Directive consolidated 2024 Arts 59–62, Single Digital Gateway Art 14, Head/Mayer 2021 abstract, Adilbish et al. WP/25/40 p.11 (page image checked), OECD 2025 executive summary, COM(2025)500 and ECA SR 13/2026 paras 81–109 and Annex I (p.41 image checked) consulted. Original entry-cost and institutional classification tables; explicitly hypothetical hours, no financial or company-specific figures. No matching cover/media registry entry or imported imagery. Full Head/Mayer paper, national implementation and empirical firm-level entry study not independently verified; new CI/live rendering pending. |
| `_posts/2026-12-05-europe-demography-and-migration.md` | Substantial rewrite; Eurostat July 2026 population release and demographic balance, resident population methodology and adjustment glossary, February 2026 age structure/fertility extracts, Regions 2026 (2024 observations), July 2026 overqualification analysis, EUROPOP2025 release and metadata, OECD regional and local integration publication summaries, 2024 Ageing Report and methodology publication records consulted. Original hypothetical dependency, employment and school capacity tables; no imported images or matching media registry entry. Full Ageing Report and OECD case-study chapters, country-level causal evidence, new CI and independent live verification outstanding. |
| `_posts/2026-12-05-europe-electricity-transition.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-fasty-http-boundaries.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-illyria-and-rome.md` | CI passed (47749601054); substantial rewrite; Polybius II.6–12 Paton, Appian 7–8 White, Livy XLV.26 Latin, Strabo VII.7.4 Jones, Velleius II.110–115 Latin/English excerpts; Dzino 2010 chapter summaries and 2014 article extract; Lamboley et al. 2010 pp.165–166, Haxhimihali 2011 pp.493–494, Nallbani 2017 abstract, Hyllested/Joseph 2022 conclusion, Breu 2022 and Crăciun 2024 abstracts consulted. Original settlement and evidence tables, no imported images or matching media registry entries. Full ancient critical apparatus, restricted monographs, full Komani and linguistic studies and new CI/live rendering outstanding. |
| `_posts/2026-12-05-justinian-law-and-empire.md` | Substantial rewrite; Tanta, Omnem, Institutes I, Novel 8, Procopius Buildings I.1, plague debate and Robbins manuscript catalogue checked; chronology table and license-reviewed mosaic. Mainstone extract only; Wars detailed passages and live publication still require checks. |
| `_posts/2026-12-05-linux-virtual-memory.md` | Substantial rewrite; Linux proc, memory concepts, page tables, overcommit, cgroup v2, PSI and mmap/mincore/madvise/getrusage documentation checked; Denning 1968 ACM record and MIT report abstract consulted. Actual Linux 6.18.64 anonymous residency, warm file translation and same-process copy-on-write experiment; all assertions passed. Original mathematical models and tables; script and output in `_editorial/vm-experiment.py` and `_editorial/vm-experiment.md`. Full Denning paper, independent reruns, cold storage and pressure tests, and CI/live verification remain outstanding. |
| `_posts/2026-12-05-local-inference-memory.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-migration-numbers-and-definitions.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-oracle-mvcc.md` | Substantial rewrite; Oracle 19c concurrency, transactions, application development, undo management, version-sensitive UNDO_RETENTION, V$UNDOSTAT and Flashback documentation checked; Berenson and Fekete publication abstracts consulted. Executed six-history JavaScript finite model: historical check violates capacity in four histories, serialized guard in zero. Source and output in `_editorial/mvcc-model.cjs` and `_editorial/mvcc-model.md`; original tables and illustrative SQL, no third-party imagery in body or matching registry entry. Oracle server testing, full research papers, independent reproduction and live verification outstanding; CI passed (47649578928). |
| `_posts/2026-12-05-orchestrata-retrospective.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-pdf-incremental-updates.md` | CI passed (47666934211); substantial rewrite; ISO 32000-2 clauses 7 and 12 published errata, RFC 5652 CMS, RFC 5280 and RFC 3161 records, ETSI EN 319 142-1 V1.3.1 pp. 16 and 18 examined. Four detached CMS text-message cases executed with OpenSSL 3.5.5; source and output in `_editorial/cms-experiment.py` and `_editorial/cms-experiment.md`. Original tables replace two existing diagrams with unverified provenance. Full ISO text, complete PKI requirements, genuine signed PDF fixtures, independent reproduction and new build/live verification outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-acroforms.md` | CI passed (47678912163); substantial rewrite; ISO 32000-2 clause 12.7 published corrections, pypdf 5.9.0 form docs, iText 8.0.3 API, PyMuPDF bake API and W3C PDF12 examined. Four generated two-widget PDF 1.7 fixtures and one flattened derivative executed; value/appearance divergence and raster preservation assertions passed in pypdf 5.9.0/PyMuPDF 1.26.7. Source and output in `_editorial/acroform-experiment.py` and `_editorial/acroform-experiment.md`. Original graph and tables, no body image or matching registry entry. Full ISO text, second renderer, accessibility interaction tests, wider fixtures, pdfShield-specific evidence, CI/live rendering outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-annotations.md` | Substantial rewrite; ISO 32000-2 corrections 12.5.2, 12.5.5, 12.5.6.2–5, PyMuPDF annotation/coordinate/bake/redaction documentation and W3C PDF11 examined. Executed original, flattened, deleted and unchanged-rewrite control fixtures using PyMuPDF 1.26.7/pypdf 5.9.0; original has 3 annotation references including popup, 1 reply edge; derivatives 0; text retained. Pixel differences 351 flattened vs shown, 298 deleted vs hidden, controls 0. Original tables and affine derivation, no matching media entry. Source and output in `_editorial/annotation-experiment.py` and `_editorial/annotation-experiment.md`. Full ISO text, second renderer, accessibility, multi-page/rotated/signed fixtures, product evidence, CI/live verification outstanding; CI passed (47685070028). Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-bookmarks.md` | CI passed (47691367025); substantial rewrite; ISO 32000-2 errata clauses 12.3.3 and 12.4.2, PDF Association page labels, pypdf 5.9.0 reader/writer API, PyMuPDF document API and W3C PDF2 examined. Actual synthetic PDF merge, reorder, relabel and qualified destination control; four outline targets preserved, duplicate name reduced to one, repeated labels independent of target identity. Assertions passed; reproducible script and results in `_editorial/bookmark-experiment.py` and `_editorial/bookmark-experiment.md`. Original tables; no body imagery or matching cover entry. Full ISO text, link/action consumer migration, viewer/accessibility interaction, signed and rotated fixtures, product evidence and live verification outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-commercial-performance.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-crm-document-workflows.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-electronic-seals.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-ffi-ownership.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-incremental-invariants.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-metadata.md` | CI passed (47697947197); substantial rewrite; ISO 32000-2 clauses 14.3–14.4 published corrections, ISO 16684-1 abstract, Adobe XMP specification overview and Dublin Core/Media Management namespace references, pypdf 5.9.0/PyMuPDF metadata APIs, W3C PDF18 and OWASP XML guidance examined. Five actual synthetic PDF states tested; both original markers survived three incremental edits including removal of both current metadata sources, neither remained after separate garbage-collected rewrite; page text and raster assertions passed. pypdf indexing diagnostic recorded. Original tables; no imported imagery or matching cover registry entry. Source and output in `_editorial/metadata-experiment.py` and `_editorial/metadata-experiment.md`. Full ISO/XMP specifications, broader disclosure fixtures, second renderer, signatures, accessibility, pdfShield-specific evidence and live deployment outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-native-html-rendering.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-ocr.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-pdf-specification.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-pdfa.md` | CI passed (47704268487); substantial rewrite; ISO 19005-2:2011 official scope, PDF Association ISO 19005 overview, Library of Congress sustainability factors and textual format catalogue/recommendations, veraPDF documentation and published parts 2/3 rules 6.1.3-2, 6.2.11.4.1-1 and 6.6.4-1/2, NDSA preservation framework examined. Four actual PDF fixtures tested with PyMuPDF 1.26.7/pypdf 5.9.0; declared profile, font program and encryption probes plus paired raster/text assertions passed. Original tables, no matching cover registry entry or third-party images. Source/output in `_editorial/pdfa-experiment.py` and `_editorial/pdfa-experiment.md`. Full ISO texts, full-profile veraPDF run, independent renderer, attachment/color/accessibility cases, pdfShield-specific evidence and CI/live verification outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-retrospective.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-signature-trust.md` | Substantial rewrite; RFC 5652 sections 5 and 11, RFC 5280 section 6, RFC 3161, RFC 6960 status semantics, ISO 32000-2 clause 12 published corrections and OpenSSL 3.5 CMS/verification docs consulted. Actual PDF 1.7 detached CMS fixture (17,339 bytes; 953 covered), six assertions passed using OpenSSL 3.5.5 and pypdf 5.9.0: integrity, correct/wrong trust anchors, purpose mismatch, expiry and modified covered text. Original tables; no third-party body image or matching cover entry. Source/output in `_editorial/trust-experiment.py` and `_editorial/trust-experiment.md`. Full ISO/PAdES review, independent PDF validator, revocation/timestamp fixtures, product evidence and live verification outstanding; CI passed (47709869582). Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-strict-parsing.md` | Pending full editorial and evidence review Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-pdfshield-xref.md` | CI passed (47673227050); substantial rewrite; ISO 32000-2 clause 7.5.8 published errata, PDF Association glossary and open issue 237, qpdf implementation notes and PyMuPDF save API consulted. Actual synthetic PDF serialization and incremental update using PyMuPDF 1.26.7 and pypdf 5.9.0; metadata, text, page count, prefix and Prev assertions passed; equal render samples in one engine; pypdf emitted non-zero-indexed table diagnostic. Source and output in `_editorial/xref-experiment.py` and `_editorial/xref-experiment.md`. Original tables; no matching image registry or imported media. Full ISO text, hybrid conflict fixtures, broader conformance and pdfShield-specific evidence, independent rerun, CI/live rendering outstanding. Owner reports engineering work completed; independent technical verification not implied. Defer further experiments/rewrites unless a specific editorial, factual or confidentiality issue requires correction. |
| `_posts/2026-12-05-retrying-distributed-work.md` | Substantial rewrite; RFC 9110 §9.2.2, Saltzer et al. duplicate suppression (page image checked), Chubby sequencers, Featonby idempotent API contract and SQLite transaction docs checked; Sagas abstract consulted, full text unavailable. Four actual SQLite 3.46.1 child-process exit scenarios, stale generation and payload conflict assertions passed. Existing schematic SVGs inspected and retained; provenance and live rendering pending. Experiment in `_editorial/recovery-experiment.py` and `_editorial/recovery-experiment.md`. No real network or printer tested; CI/live verification outstanding. |
| `_posts/2026-12-05-roman-republic-citizenship.md` | Substantial rewrite expanded with primary-source verification: Polybius VI.26, Appian I.21, 49, 53, 55, Velleius II.20.2, Cicero Pro Archia 6–11 and Verrines 2.5.160–170, Pompeius Strabo inscription CIL I² 709, and British Museum Social War coin catalogue checked. Santangelo A10 page image confirms conjectural reading and conflicting tribe counts; Mouritsen 1998 selected text, Raggi 2014 review of Kendall, Millar and Mouritsen 2001 extracts, and OCD voting entry consulted. Added original voting table and legal protection analysis; no imported images or matching registry entry. Full Kendall, Millar and Mouritsen 2001 texts, remaining ancient references and live verification outstanding; CI passed (47660871939). |
| `_posts/2026-12-05-rome-and-the-punic-wars.md` | Substantial rewrite published to main; primary text sections checked, archaeological catalogue and journal metadata checked; full journal texts and image reuse permissions outstanding. Original chronology table included. |
| `_posts/2026-12-05-routesolver-local-search.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-science-and-the-uncomfortable-result.md` | CI passed (47755803675); Substantial rewrite; Michelson–Morley 1887 pp.340–341 excerpts, APS historical account, CERN 2011–2012 chronological updates, OPERA 2012 dedicated-data abstract, ASA 2016 principles and 2021 task force, Lakens 2017 selected full-text sections, Kalibera/Jones and Dean/Barroso abstracts, Nosek et al. abstract and National Academies definitions consulted. Original hypothetical equivalence, mechanism and latency examples, no measurements claimed; no matching image/media registry entry or imported artwork. Full Nosek and benchmarking papers, original OPERA v1 access, new CI/live rendering outstanding. |
| `_posts/2026-12-05-software-that-belongs-to-people.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-sovereignty-and-interdependence.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-the-day-the-web-became-public.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-the-price-of-cheap-software.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-the-value-of-understanding.md` | Pending full editorial and evidence review |
| `_posts/2026-12-05-time-away-from-the-screen.md` | Pending full editorial and evidence review |
| `_posts/2026-12-06-donation-of-constantine.md` | Substantial essay; Coleman edition and introduction, Eusebius IV.61–64, council canons, Fried bibliographic summary and Renaissance Quarterly article checked; linked primary texts and extended reception analysis. Remaining bibliography, eighth-century chronology, live related links and visual rights need review. |

## Pages and redirects (19)

| File | Review status |
| --- | --- |
| `404.html` | Pending content or redirect validation |
| `about/index.md` | Pending content or redirect validation |
| `blog/2026/12/05/commodo-ai-retrospective/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/constraint-solver-results/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/engineering-beyond-technology/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/local-inference-memory/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/orchestrata-retrospective/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/pdf-incremental-updates/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/pdfshield-retrospective/index.html` | Pending content or redirect validation |
| `blog/2026/12/05/retrying-distributed-work/index.html` | Pending content or redirect validation |
| `blog/index.html` | Pending content or redirect validation |
| `index.md` | Pending content or redirect validation |
| `projects/commodo-ai/index.md` | Pending content or redirect validation |
| `projects/index.md` | Pending content or redirect validation |
| `projects/orchestrata/index.md` | Pending content or redirect validation |
| `projects/pdfshield/index.md` | Pending content or redirect validation |
| `projects/pgshield/index.md` | Pending content or redirect validation |
| `projects/zarkwaf/index.md` | Pending content or redirect validation |
| `work/index.md` | Pending content or redirect validation |

## Structured public content and media (10)

| File | Review status |
| --- | --- |
| `content/article-images.json` | Partial rights review: replaced Justinian photograph after Commons attribution conflicted with originating publisher license; Carole Raddato replacement has Flickr-reviewed CC BY-SA 2.0. Durrës image and actual rendering remain to check. |
| `content/article-media.json` | Removed duplicate Justinian mosaic with conflicting licensing metadata; empty registry now; ArticleVisual supplies the single credited cover. Live rendering pending. |
| `content/brands.json` | Pending accuracy, rights and public-copy review |
| `content/cube.json` | Pending accuracy, rights and public-copy review |
| `content/editorial-home.json` | Pending accuracy, rights and public-copy review |
| `content/experience.json` | Pending accuracy, rights and public-copy review |
| `content/home.json` | Pending accuracy, rights and public-copy review |
| `content/project-imagery.json` | Pending accuracy, rights and public-copy review |
| `content/sculpture.json` | Pending accuracy, rights and public-copy review |
| `content/site.json` | Pending accuracy, rights and public-copy review |

## Astro public-copy candidates (47)

These files are candidates, not all independent pages; classify visitor-facing copy, accessibility labels, generated metadata and exports, or record no public copy after inspection.

| File | Review status |
| --- | --- |
| `src/components/AgentDialog.jsx` | Pending copy classification and review |
| `src/components/ArticleMedia.astro` | Pending copy classification and review |
| `src/components/ArticleVisual.astro` | Pending copy classification and review |
| `src/components/ConstraintSketch.jsx` | Pending copy classification and review |
| `src/components/EngineeringAtlas.jsx` | Pending copy classification and review |
| `src/components/ListenDialog.jsx` | Pending copy classification and review |
| `src/components/ProjectFlow.jsx` | Pending copy classification and review |
| `src/components/ProjectIdentity.astro` | Pending copy classification and review |
| `src/components/ReaderDialog.jsx` | Pending copy classification and review |
| `src/components/SectionIcon.astro` | Pending copy classification and review |
| `src/components/Share.jsx` | Pending copy classification and review |
| `src/components/ThemeSelect.jsx` | Pending copy classification and review |
| `src/components/Tools.jsx` | Pending copy classification and review |
| `src/components/VoiceOrb.jsx` | Pending copy classification and review |
| `src/components/cube/CubeScene.jsx` | Pending copy classification and review |
| `src/components/cube/EngineeringCube.jsx` | Pending copy classification and review |
| `src/components/cube/faceTexture.js` | Pending copy classification and review |
| `src/components/experience/LandscapeExperience.jsx` | Pending copy classification and review |
| `src/components/experience/Monolith.jsx` | Pending copy classification and review |
| `src/components/experience/Scene.jsx` | Pending copy classification and review |
| `src/components/experience/Terrain.jsx` | Pending copy classification and review |
| `src/components/experience/sceneModel.js` | Pending copy classification and review |
| `src/components/experience/useChapter.js` | Pending copy classification and review |
| `src/components/sculpture/EngineeringSculpture.jsx` | Pending copy classification and review |
| `src/components/sculpture/MechanismScene.jsx` | Pending copy classification and review |
| `src/hooks/useLocalNarration.js` | Pending copy classification and review |
| `src/hooks/useNarration.js` | Pending copy classification and review |
| `src/layouts/Site.astro` | Pending copy classification and review |
| `src/lib/brands.js` | Pending copy classification and review |
| `src/lib/content.js` | Pending copy classification and review |
| `src/lib/export-content.js` | Pending copy classification and review |
| `src/lib/narration-text.js` | Pending copy classification and review |
| `src/lib/seo.js` | Pending copy classification and review |
| `src/lib/social.js` | Pending copy classification and review |
| `src/pages/404.astro` | Pending copy classification and review |
| `src/pages/[...export].md.js` | Pending copy classification and review |
| `src/pages/[...path].astro` | Pending copy classification and review |
| `src/pages/agent-catalog.json.js` | Pending copy classification and review |
| `src/pages/agent-profile.json.js` | Pending copy classification and review |
| `src/pages/blog/[slug].astro` | Pending copy classification and review |
| `src/pages/blog/[slug].md.js` | Pending copy classification and review |
| `src/pages/blog/index.astro` | Pending copy classification and review |
| `src/pages/feed.xml.js` | Pending copy classification and review |
| `src/pages/index.astro` | Pending copy classification and review |
| `src/pages/llms-full.txt.js` | Pending copy classification and review |
| `src/pages/llms.txt.js` | Pending copy classification and review |
| `src/pages/personal/index.astro` | Pending copy classification and review |

## Publication verification

- Punic Wars batch workflow 47603274943 succeeded (head 9e6a295). The preceding Donation of Constantine and Roman citizenship workflows also succeeded. New Constantine batch requires CI and live-page verification.
- Historical photographs are not copied until their reuse license and attribution have been checked. The Punic Wars essay links to the archaeological catalogue instead.
- No new product claims or personal financial details added in this batch.

- Constantine/Donation batch workflow 47608522679 completed successfully. Public URLs could not be opened by the external verification tool; live HTML not confirmed.
- Justinian image audit: originating Smarthistory page credits Steven Zucker under CC BY-NC-SA 2.0 whereas Commons listed CC BY 2.0 and conflicting embedded metadata. Replaced that image in the cover registry with Carole Raddato's independently Flickr-reviewed CC BY-SA 2.0 photograph (Commons: The mosaic of Emperor Justinian and his retinue.jpg); removed the duplicate body image. New batch build and live check pending.

- Justinian batch workflow 47612875405 completed successfully. SSA batch includes original code and no third-party images; new CI/live validation pending.

- SSA publication workflow 47617663595 completed successfully; public URL inaccessible to external verifier. WAL batch includes executable experiment and captured output; new workflow and live publication pending.

- WAL publication workflow 47622905765 completed successfully. Distributed recovery batch retains two existing repository diagrams and adds a reproducible experiment. New workflow and live publication require verification.

- Distributed recovery publication workflow 47628025813 completed successfully. External live URL retrieval failed again. CPU locality batch includes original tables, schematic, executable C benchmark and captured output; CI and live deployment pending.

- CPU locality publication workflow 47633158451 completed successfully. External live page retrieval failed. Linux virtual memory batch adds original tables, mathematical analysis and reproducible experiment; new CI/live verification pending.

- Linux virtual memory workflow 47638659388 completed successfully; external live page retrieval failed. Kafka ordering batch includes original analysis and finite model; no third-party imagery, broker testing or throughput claims. New CI/live verification pending.

- Kafka workflow 47643598230 completed successfully; external live URL retrieval failed. Oracle MVCC revision includes original finite model and analytical tables; new CI/live verification pending.

- Oracle MVCC workflow 47649578928 completed successfully. Anna Komnene historian essay expanded and direct primary-text links checked; no new imagery or metadata changes. Full scholarly texts and independent live rendering remain outstanding.

- Anna Komnene historian workflow 47655145807 completed successfully; public URL not retrievable by external verifier. Roman citizenship batch verifies additional primary passages, selected historiography and a material-object catalogue; original hypothetical voting table and no third-party image reproduction. Full scholarly texts and new CI/live verification pending.

- Roman citizenship workflow 47660871939 completed successfully; live retrieval failed. PDF revision-aware validation batch includes original analytical tables and a detached CMS experiment; no actual signed PDF was validated. New CI/live verification outstanding.

- PDF revision-aware validation workflow 47666934211 completed successfully; live URL could not be opened by external verifier. Cross-reference essay includes actual independent-library PDF fixtures, original analytical tables and explicit distinction between same-revision hybrid interpretations and normative corrections. New CI/live verification outstanding.

- Cross-reference workflow 47673227050 completed successfully; external live URL retrieval failed. AcroForms batch includes an executed independent-library fixture study, original graph and tables, and a distinct accessibility discussion. New CI/live verification pending.

- AcroForms workflow 47678912163 completed successfully; public URL retrieval failed. Annotations batch records actual structural and raster observations, including nonzero differences and zero-difference rewrite controls. No third-party images introduced. New CI/live verification outstanding.

- Annotations publication workflow 47685070028 completed successfully. Bookmarks batch includes original analytical tables and actual synthetic PDF experiments on outline target identity, name collision and labels. New CI/live verification pending.

- Bookmarks publication workflow 47691367025 completed successfully; external public URL retrieval failed. Metadata batch includes five executed independent-library states and original tables. New CI/live verification pending.

- Metadata publication workflow 47697947197 completed successfully; public URL retrieval failed. PDF/A batch adds four executed independent-library fixtures and original analytical tables; targeted probes are not a full conformance validation. New CI/live verification pending.

- PDF/A publication workflow 47704268487 completed successfully; external public URL retrieval failed. Signature trust batch includes an actual synthetic PDF with embedded detached CMS, two trust anchors, purpose/time variations and tampering control. New CI/live verification pending.

- Signature trust publication workflow 47709869582 completed successfully. Reconciled current main inventory (77 articles, 153 tracked candidates); user-completed work outside the visible main branch remains unverified. Shifted focus away from existing pdfShield revisions. Hybrid memory essay references actual Commodo dev source and independently executed arithmetic; no Zig/device benchmark. New CI and live verification pending.

- Hybrid attention workflow 47716145686 completed successfully; external live URL retrieval failed. Bandwidth batch expands existing article with primary algorithm and source references, independently checked analytical bounds and original chart. No physical inference measurements. New CI/live verification pending.


- Bandwidth workflow 47722777055 completed successfully; live URL retrieval failed. Owner scope adjustment recorded. Dyrrhachium essay compares competing accounts and the Venetian charter dating debate; existing cover credit verified. New CI/live verification pending.

- Dyrrhachium workflow 47729014360 completed successfully. First Crusade essay compares Nicaea and Antioch, the conditional nature of territorial claims and competing accounts of Philomelium; original analytical table. No new imagery or technical collection changes. New CI and independent live publication verification pending.

- First Crusade workflow 47735194765 succeeded; independent public URL retrieval failed. Succession essay distinguishes designation, subsequent allegations, residential rights and religious profession, and cites the Kecharitomene charter. No technical collection changes or third-party artwork. New CI/live verification pending.

- Succession workflow 47742324348 succeeded; external live URL retrieval failed. Illyria and Rome essay distinguishes royal jurisdiction, Roman diplomatic and fiscal arrangements, archaeology and linguistic ancestry; no technical collection changes or imported artwork. New CI/live verification pending.

- Illyria and Rome workflow 47749601054 succeeded; external live URL retrieval failed. Science essay distinguishes negative evidence, systematic timing errors, equivalence, benchmark mechanisms and exploratory versus confirmatory inference. Original hypothetical analytical tables; no new engineering experiments or imported imagery. New CI/live verification pending.

- Science workflow 47755803675 succeeded; independent live URL retrieval failed. Europe fragmentation essay compares legal commitments, evidence portability, entry-cost economics, econometric limitations, procurement and audit outcomes; original hypothetical tables. No technical collection changes or imported imagery. New CI/live verification pending.

- Europe fragmentation workflow 47764131572 succeeded; external live URL retrieval failed. Population arithmetic revision separates demographic accounting, age and employment ratios, fertility timing, geographic capacity, qualification recognition and projection assumptions; original hypothetical tables only. No engineering collection changes. New CI/live verification pending.
