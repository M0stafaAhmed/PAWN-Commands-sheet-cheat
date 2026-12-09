# Phase 4 — verification

Baseline 657764f57a97e9c11ee60968e96a9742ebaca58c. Independent Phase 1 condensed map comparison: all 495 original ID/line-range pairs matched before candidate creation. All five Codex file bodies were fetched from pinned revisions and compared with the corresponding Git blob content: exact text match. No source procedure executed.

| Population | Verified |
|---|---:|
| Sections | 34/34 |
| Cards | 141/141 |
| Groups | 73/73 |
| Children | 247/247 |
| Legacy root anchors | 175/175 |
| Favorite keys and original card mappings | 140/140 |
| Canonical entries | 457 |
| Multi-variant canonical entries | 20 |
| Merges / dropped / rewritten | 0 / 0 / 0 |

Catalog contract: schemaVersion 1, unique canonical IDs, exactly one membership per original identity, valid original spans, five exact source snapshots, source repository/ref/blob metadata and 18 adjacency-family tags. Existing IDs and routes preserved. Baseline and candidate model compared for identical manifest, locator data, favorites, migration, favorite metadata and clipboard values. All original search strings retained; exact original source text appended to Codex entries. Every canonical ID returns itself and all member variants. Generated HTML count remains 36. Generated IDs unique. Sample search results:

| Query | Original identities | Canonical entries |
|---|---:|---:|
| nmap | 24 | 17 |
| hashcat | 19 | 19 |
| sqlmap | 12 | 10 |
| reverse shell | 17 | 17 |
| burp | 48 | 47 |

Executed candidate model and static Phase 3/4 assertions in a JavaScript isolate: 2971 assertions. Simulated interaction suite executed unchanged. Results:

- PASS Phase 3: 36 shared shells, catalog, 141 copy controls, 140 favorite controls, preserved starfield, script syntax
- PASS Phase 3: 50 token contrast pairs, minimum 5.33:1
- PASS: legacy bookmark forwarding, rejected external forwarding, source group reveal and malformed hash handling
- PASS: no animation preference or control
- PASS Phase 4: five original source snapshots, 495 unique variants, 18 families, 457 canonicals, 140 stable favorite mappings, routes and duplicate negative control
- PASS Phase 3: 27 simulated interaction checks

Existing UI JS/CSS, source fragments, layout, Firebase configuration and browser-local favorite implementation unchanged. Firebase mentions in reference text are not SDK/runtime dependencies. Production user previously verified star/persist/reload/unstar; no browser data accessed in Phase 4. No security command run. Full Node filesystem build and native branch browser acceptance remain pending. Branch deployment rule disables phase4/integration; no deployment requested. No PR, main change, history rewrite, Codex write or Firebase operation.
