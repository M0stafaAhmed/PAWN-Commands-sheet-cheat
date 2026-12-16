# CRTP lab integration

Branch: `feat/crtp-lab-integration`  
Base: `d81253375d14876c05e4d4ca049d4bdc09b8be5d`

## Placement

The owner-provided CRTP data is preserved and integrated in three layers:

1. **Verbatim source context**
   - `data/crtp/04-crtp-detailed-report.html` — full attack walkthrough.
   - `data/crtp/05-infra-and-accounts.html` — forest/host/account/password/trust reference.
2. **Operational playbook**
   - `data/playbooks.json` → `crtp-active-directory-lab`.
   - 8 phases, 20 required steps.
   - 24 placements of existing PwnRef reference cards where the current catalog genuinely matches.
   - Explicit coverage gaps preserve the source report as the authority when PwnRef has no matching card.
3. **Generated PwnRef context pages**
   - `playbooks/crtp-active-directory-lab.html` — the operational checklist/playbook.
   - `playbooks/crtp-active-directory-lab-report.html` — PwnRef-styled rendering of the full source walkthrough.
   - `playbooks/crtp-active-directory-lab-environment.html` — PwnRef-styled rendering of the lab topology/accounts source.

The generated context pages use the exact source body from the preserved HTML; they do not rewrite the offensive commands, attack sequence, impact text or remediation text.

## Integration code

- `site/playbooks.mjs` validates the eighth playbook, renders source-backed context pages, adds context links and keeps the existing card inspector contract.
- `site/playbooks.js` accepts the new playbook/context routes for state restoration.
- `site/navigation.js` gives the CRTP track a compact-navigation icon.
- `styles.css` adapts the original CRTP body classes into the current PwnRef theme without changing source content.
- `tests/phase6.mjs` checks the 20-step track, the two context pages, exact source-body inclusion, route generation and existing playbook/card invariants.

## Verification

Vercel preview deployment `dpl_6Ztp3jpcjLhegM57rtiR5Eu3M418` built branch commit `020373cf1a31594dbe688eef73aebea2e7d301db` successfully.

Observed build checks include:
- CRTP integration: 20-step offensive lab playbook and two exact source-backed context pages.
- Phase 6: 8 playbooks plus source-backed CRTP context pages.
- Compact navigation: 8 track icons.
- Existing Phase 2–5 identity, card, clipboard, navigation and preservation checks passed.
- Generated output: 69 files.

The preview deployment is READY. Generic web retrieval of the preview was unavailable, so native browser interaction/visual acceptance is not claimed here.


## Current source-parity verification — 2026-12-16

The two owner uploads were re-read in full and compared directly with the branch copies before delivery:

- `04-crtp-detailed-report.html`: exact text equality; 708 rendered source lines, zero differing lines.
- `05-infra-and-accounts.html`: exact text equality; 210 rendered source lines, zero differing lines.

This verifies that the branch preserves the uploaded offensive walkthrough and lab-context text. The generated context pages still wrap only the source `<body>` content in the PwnRef shell; they do not substitute defensive commands or rewrite the attack sequence.
