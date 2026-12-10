# Phase 6 — Vulnerability assessment taxonomy refactor

Base production commit: 4f9c0488e9097c79368f9084757800a5c9bede64. Candidate for owner review only; no merge or production promotion authorized. This revision clarifies testing objectives for existing bounded assessments without changing their procedures, evidence, checkpoints, scope, or original references. No commands or payloads added; the Phase 5 catalog is unchanged.

## Thinking method provenance

- SUB-011-09 / SEC-VULN-01 — 75c70c6e8197da1b7dd916cc14b5ca2ba200faa6: distinguish vulnerability property, control, evidence and unknowns.
- SUB-011-03 / SEC-WEB-01 — 0e2b5a8ea3b8c6ec2f914bac5bb4eef59f2852a6: distinguish identity, input and state-boundary checks.
- SUB-011-17 / SEC-PATH-01 — d72e87e08016f5796550ff41d3b6a24147df0bf8: preserve independent evidence relationships and avoid treating speculative access as achieved.
- SUB-009-03 / SW-ARCH-01 — bece824aacc731fb87245b2854059537da918212: retain existing data schema, stable step identities, revision and inspector contract.
- SUB-009-12 / SW-TEST-01 — 53b80a660718d3e0b2c1abdef3f93a60d6ac939a: independent registry oracle, reject wrong canonical ID, preserve source and evidence.

## Change inventory

| Playbook | Testing titles clarified | Additional supporting reference placements |
|---|---:|---:|
| external-recon | 12 | 0 |
| web-application | 10 | 2 |
| active-directory | 12 | 1 |
| cloud-infrastructure | 10 | 1 |
| api-testing | 9 | 2 |
| host-network | 9 | 0 |
| bug-bounty-web | 8 | 1 |
| Total | 70 | 7 |

Existing 114 steps, 38 phases, all original evidence/gates and existing reference placements preserved. Titles are testing objectives, not new execution procedures. Additional references are existing controlled-comparison, protected-state and privacy procedures, not substitutes for missing domain-specific tools. Existing coverage gaps remain documented. Credential extraction, evasion, credential reuse, escalation and lateral-movement execution references are not inserted. The request to link every step to an operational card is not fulfilled; manual evidence tasks and missing/suitable-reference gaps are not artificially populated.

Checklist revisions remain unchanged because step IDs, procedural bodies, required status and evidence are unchanged. Validation: real generator validator with actual canonical registry and mock entries/rendered cards, original-data invariants and wrong-canonical negative case passed. Full build and interactive browser validation remain separate from these checks. Content acceptance belongs to the owner.
