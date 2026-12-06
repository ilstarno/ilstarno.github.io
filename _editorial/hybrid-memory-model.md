# Hybrid cache accounting model

Source inspected: Commodo AI dev revision 52bcfbb3007a2dbc48e03392191142439e7486a8, src/core/memory_plan/{hybrid_kv,hybrid_layout,visit_capacity,planner}.zig and tests/memory_plan.zig.

The independent JavaScript BigInt model was executed in a V8 isolate using equivalent inline assertions; the checked-in Node version uses node:assert/strict and reproduces those cases. No Zig compilation or physical allocation was performed.

All 32 assertions passed. Fixture: occupied 301989888 bytes; reserved 385875968 bytes; total 389709984 bytes. Empty fixture retains the reservation. Exact budget and one-byte-short comparisons, inadequate reservations, invalid geometry, overflow, asymmetric widths and retention boundaries checked. Gemma 2 9B analytical calculation: 2016 MiB occupied vs 2688 MiB with every layer allocated to global span. Block rounding for 513 rows: 61440 bytes (16 rows/block), 258048 bytes (64 rows/block). No measured throughput or device capacity claim.

Original schematic replaces the prior repository diagram at the same path. No external image assets used. The model does not prove Zig implementation equivalence or allocator behavior.
