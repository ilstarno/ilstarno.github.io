# Bandwidth model evidence

The checked-in CommonJS script reproduces the arithmetic executed with equivalent inline assertions in a V8 isolate. All 16 assertions passed after correcting an initially incorrect trial threshold for alpha 0.95 (minimum fourteen proposals, not fifteen). No inference or physical bandwidth benchmark was run.

| alpha | E[K], gamma=16 | ideal 13.5 GB ceiling | 15.1875 GB ceiling |
| --- | --- | --- | --- |
| 0.8 | 4.887 | 55.39 | 49.24 |
| 0.9 | 8.332 | 94.43 | 83.94 |
| 0.95 | 11.638 | 131.89 | 117.24 |
| 0.99 | 15.706 | 178.00 | 158.22 |
| 1 | 17.000 | 192.67 | 171.26 |

Units are decimal GB and GB/s except the 1 GiB KV example. Independent acceptance assumption, one full weight sweep per verification iteration, no draft or attention traffic, no termination. Target 120 tokens/s is illustrative. Source: Leviathan et al. ICML 2023 algorithm 1, section 3.1 (PDF page 3 screenshot checked); Roofline section 3; GGML Q4_0 structure; FlashAttention, Chen et al. and Shazeer et al. publication abstracts; Commodo source revision 52bcfbb3007a2dbc48e03392191142439e7486a8 planner.zig inspected. GGML source link is mutable; exact structure checked in retrieved source. Original SVG generated from table, no external artwork. No matching image registry entry. Physical throughput, model-specific tensor manifest, exact acceptance distributions, second execution of checked-in Node script, full remaining papers and live publication remain outstanding.
