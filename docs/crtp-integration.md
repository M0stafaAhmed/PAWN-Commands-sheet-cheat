# CRTP lab integration

Branch: `feat/crtp-lab-integration`  
Base: `d81253375d14876c05e4d4ca049d4bdc09b8be5d`

## Placement

The owner-provided CRTP material is integrated as native PwnRef content while the original uploads remain preserved.

1. **Authoritative source snapshots**
   - `data/crtp/04-crtp-detailed-report.html` — full offensive Active Directory walkthrough.
   - `data/crtp/05-infra-and-accounts.html` — lab topology, accounts, credentials, trusts and ACL context.
2. **Native PwnRef card model**
   - `data/crtp/cards.json`
   - 26 source-backed cards total.
   - 20 attack-path cards: `CRTP-00` through `CRTP-19`, one for every walkthrough finding.
   - 6 environment/reference cards: `CRTP-ENV-01` through `CRTP-ENV-06`.
   - Every card has the normal PwnRef title/description/code-body contract, Copy and Star metadata, and the four Technical details fields: Prerequisites, Expected output, Error handling and Alternatives.
   - The offensive command text comes from the owner source; the native model does not replace exploitation, credential access, ticket forgery or persistence content with defensive substitutes.
3. **Reference-mode integration**
   - `tools/crtp-active-directory-lab.html` — canonical native reference page containing all 26 cards.
   - The CRTP topic is registered under the Active Directory navigation group.
   - All cards are registered in `PWNREF_DATA.entries`, `copyValues`, `favoriteValues` and `cardHtml`, so normal search, Copy, Star/favorites and inspector reuse work like existing PwnRef cards.
4. **Operational playbook**
   - `data/playbooks.json` → `crtp-active-directory-lab`, revision 2.
   - 8 phases, 20 required steps.
   - Every step now links first to its corresponding native CRTP card, one-to-one from `CRTP-00` through `CRTP-19`.
   - Existing PwnRef card references remain alongside the CRTP card where they genuinely match.
5. **Playbook context pages**
   - `playbooks/crtp-active-directory-lab.html` — operational checklist/playbook.
   - `playbooks/crtp-active-directory-lab-report.html` — the 20 attack-path cards rendered in native PwnRef form.
   - `playbooks/crtp-active-directory-lab-environment.html` — the 6 environment/reference cards rendered in native PwnRef form.

The context pages no longer embed the original HTML document body as a parallel design. They render the source-derived native cards while the original HTML remains preserved under `data/crtp/`.

## Integration code

- `site/playbooks.mjs` validates/registers the CRTP card dataset, adds the cards to the global PwnRef registry, renders the reference/context pages and extends playbook validation to the CRTP canonical IDs.
- `site/playbooks.js` accepts the CRTP playbook/context routes for state restoration.
- `site/navigation.js` supplies the CRTP track/reference icon mapping.
- `styles.css` keeps the normal PwnRef card contract and adds only layout tuning for long CRTP command bodies.
- `tests/phase6.mjs` verifies all 26 cards, Copy/Star metadata, Technical details, global search/navigation registration, one-to-one playbook mapping, preserved pre-existing PwnRef cards and preserved raw owner sources.

## Source-parity verification — 2026-12-16

The two owner uploads were re-read in full and compared directly with the preserved branch copies:

- `04-crtp-detailed-report.html`: exact text equality; 708 rendered source lines, zero differing lines.
- `05-infra-and-accounts.html`: exact text equality; 210 rendered source lines, zero differing lines.

The raw source therefore remains available unchanged even though the website-facing presentation is now molded into PwnRef's native card scheme.

## Verification status

Verified implementation commit: `650f620638212a0b50e56dc084fc5d9204f0f7b4`.

Vercel preview deployment `dpl_xcfHgJhpCVhoSBnNELApbbVgWJzb` reached `READY` and built the exact implementation commit. Observed checks include:

- `PASS CRTP native integration: 26 source-backed cards, Copy/Star metadata, Technical details, global search/navigation, 20-step playbook mapping and preserved raw sources`.
- `PASS Phase 6: 8 playbooks plus native CRTP reference/context pages, canonical reference integrity, unchanged pre-existing PwnRef cards and advisory navigation`.
- Existing Phase 2–5 identity, original-card, clipboard, navigation, theme and preservation checks remained green.
- Generated output: 70 files; global search index now contains 978 entries.

Production promotion and merge to `main` remain separate owner actions.


## Visual explanation layer

The native-card conversion preserves the original visual teaching material instead of flattening it into text:

- The report attack-path SVG is rendered above the walkthrough cards.
- The infrastructure forest/trust SVG and its legend are rendered from the preserved infrastructure source.
- Account, credential, employee/ACL and privileged-group references use their original HTML tables inside the native cards while retaining copyable text bodies.
- Report cards restore source headings, expected-output terminal panels, explanation callouts and notes as a visual walkthrough rail beneath the command block.
- Existing source Impact and Remediation content remains visually separated in the card where present.
- Visual fragments are extracted at build time from the preserved HTML snapshots. They are not independently rewritten copies.
- Standard command `<pre>` blocks from the source are not duplicated inside the visual walkthrough; the native PwnRef command block remains the copyable command surface. Source expected-output blocks remain visible.
- No integration-status labels are injected into the user-facing CRTP content.

Verified visual implementation commit: `8bd3ca86435b4f0bdcebc253a27240c2d15b2200`.

Vercel preview deployment `dpl_UQZ5bGgUtHNsSvF1RecCdmzvUayP` reached `READY` for that exact commit. The build explicitly reports:

- `PASS CRTP native integration: 26 source-backed cards, restored SVG/table/callout visuals, Copy/Star metadata, Technical details, global search/navigation, 20-step playbook mapping and preserved raw sources`.
- Existing Phase 2–6 regression checks remain green.
