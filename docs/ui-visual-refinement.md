# Whole-site visual refinement — review candidate

Base: 6440a34875c1c2ab96c5c34a939377e7de1bf207. Scope: visual presentation only. The existing reference and playbook content, application state, DOM, JavaScript, data schema, routing and build configuration remain unchanged.

## Findings from static inspection
- Multiple generations of CSS rules have accumulated, including conflicting mobile header breakpoints and inconsistent surface treatments.
- Reference home, section pages, cards, tables, result rows, playbook library, timeline and dialogs use different radius and surface conventions.
- Titles and labels require consistent natural line heights and wrapping; long content must not be clipped.
- The approved violet space identity, both existing theme palettes, interactive starfield and reduced-motion behavior must be preserved.

## Implemented
A final scoped CSS layer standardizes surfaces, radius, typography, spacing and wrapping across existing views, harmonizes visual controls, preserves theme tokens and removes moving-card hover layout distraction. The existing three-row mobile header layout now applies consistently at widths up to 900px, matching the sidebar breakpoint. Inspector and favorites retain the same geometry, controls and behavior except surface styling. No new navigation, commands, linking, automation, content or features.

## Method provenance
- ART-DESIGN-01 / SUB-033-01 — b9889e3f8a321ff0c6e49bd2d6a3f120a5cf3616: consistency, hierarchy and contrast.
- SW-ARCH-01 / SUB-009-03 — bece824aacc731fb87245b2854059537da918212: presentation boundary and preservation of data/behavior.
- SW-TEST-01 / SUB-009-12 — 53b80a660718d3e0b2c1abdef3f93a60d6ac939a: exact changed-file and content invariants.

## Acceptance and limitations
Static source review only; no independent screenshot, interactive browser, computed contrast or device testing performed. Review reference home, tool pages, cards, search results, favorites, playbook library, timeline and Inspector in dark and light at 320, 390, 768, 900, 1024 and 1440px. Verify no page overflow or clipped text, preserved starfield, visual focus, modal dismissal, scrolling and persisted state. Existing build tests remain unchanged. This is a presentation review candidate, not a claim that the entire UX is accepted. No merge authorized.
## Screenshot-driven second pass
The owner's first screenshot shows legacy attribute text leaking into original card wrappers. Confirmed malformed opening-tag attributes in the original template; the generator previously copied those attributes into generated HTML. Rebuild only the wrapper from known identity fields after existing clipboard/favorite extraction. Source modules and all stored values remain unchanged. Regression checks assert clean wrappers and compare original displayed code/description blocks across all 141 original cards. Imported cards already use generated attribute-safe wrappers.

The second screenshot shows a clipped playbook title. Apply natural system font metrics, increased line height, vertical breathing room and explicitly unconstrained wrapping to shared page headings. Improve wrapping in card headers, narrow layouts, phase headings and Inspector links. These are CSS/markup-only changes. Browser inspection of the actual deployment is still required; build checks do not establish pixel-level acceptance.
## Sidebar and browser identity
Added a 60px icon rail (desktop), default collapsed state and a single expand/pin/collapse button. Expanded state uses a 300px sidebar and is persisted via pwnref-sidebar-pinned; mobile retains the existing modal drawer and ignores the desktop pin while narrow. All seven existing playbook titles are listed in the expanded sidebar on library and detail views; the selected track also retains its phase links. New SVG favicon uses the existing violet/space/lightning identity and is copied by the build. Added state-transition tests and generated-menu/favicon regression assertions. No catalog, playbook or command content changes.
## Master/child sidebar correction
Owner clarified the master controls must remain unchanged; the adjacent child column itself switches between icons and text. Desktop now has a permanent 60px master column and a 60px compact child (120px total), expanding to the existing 300px total width when pinned. The compact column is derived directly from rendered navigation groups, including links inside closed categories. Every one of the 55 existing reference destinations and seven playbooks has a semantic line icon, with numbered icons for the current track's phases. Native links, accessible names, titles, active states, scrollable child list and stored pin state are preserved. Mobile keeps the existing labeled drawer. No content or command reference edits. Shared icon families are used for similar destinations, with tool-specific accessible labels; these are not official tool logos. Regression tests cover icon mapping completeness, compact link parity, idempotent construction and panel state. Browser inspection is still required for visual acceptance.
