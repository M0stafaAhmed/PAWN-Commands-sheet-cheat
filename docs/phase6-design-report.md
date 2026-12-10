# PwnRef — Phase 6 Design Report
## Methodologies & Playbooks

| Document control | Value |
|---|---|
| Status | PROPOSED — awaiting owner design approval |
| Date | 2026-12-10 |
| Baseline | `main` at `8469a54f3177be6cef145b81273444a656962974` |
| Scope | UX/UI design and interaction architecture only |
| Implementation authorization | None; no Phase 6 branch, code, schema, or build changes |

## 1. Executive summary

PwnRef currently answers "What command do I need?" Phase 6 should answer "Where am I in my workflow, what do I need to review next, and which reference card supports that step?" These are complementary activities, not competing catalogs. Reference Mode must remain the fast lookup experience; Playbook Mode must provide continuity, orientation and optional progress without turning a private cheat sheet into a project-management application.

**Recommended direction (Option A):** dedicated, directly addressable Playbook pages, a clearly labeled Reference / Playbooks navigation switch, a vertical phase-and-step timeline as the primary view, a compact SVG phase navigator, and a shared command inspector on desktop that becomes a bottom sheet or full-screen view on mobile. Preserve both modes' last useful state. The inspector renders the existing reference card, rather than copying its command or rewriting its content.

This is a recommendation for discussion, not a selected implementation. Options B and C remain available for owner review. No playbook procedure content is specified here; phase and step names in wireframes are illustrative interface placeholders.

## 2. Current-state audit and design implications

| Observed in the current repository | Design implication |
|---|---|
| Shared header and navigation with tool/topic pages, global search, theme switch, favorites and back-to-top | Keep familiar navigation and existing quick actions; add one explicit destination, not a competing toolbar. |
| Build-generated multi-page architecture with stable card IDs and routes | A dedicated playbook route is a natural extension; an SPA migration is unnecessary. |
| `PWNREF_DATA.cardHtml`, `copyValues` and `favoriteValues` provide the existing card representation and behavior | Reference cards can be reused in an inspector using original stable IDs. Avoid a second command database. |
| 388 command/procedure cards; 387 have favorite records and 388 have copy values | Respect actual capabilities per card; do not manufacture a missing favorite action. |
| Search renders matching cards locally and clears results when a normal navigation result is selected; no explicit cross-page search-state restoration is present in the inspected search module | Mode switching requires a designed state-restoration contract. Browser Back alone cannot be assumed sufficient. |
| Current card disclosure is intentionally minimal: four technical fields, real warnings when present, no visible review badges or source lists | Preserve this decision in every playbook inspector. Do not reintroduce audit chrome. |
| Existing sidebar/favorites share overlay, inert-background and focus-management logic | A new inspector must coordinate with those surfaces, not create independent conflicting overlays. |
| Dark violet space aesthetic, optional light theme, interactive starfield and reduced-motion handling | Reuse theme tokens and background behavior. Do not add an animation controller or introduce a separate visual identity. |
| Existing build checks include fixed reference population/page assumptions | Future implementation must extend page-count expectations without weakening the existing 388-card, copy and favorite invariants. |

Observed facts above are grounded in repository source, not a new browser usability test. Phase 5 technical review scopes remain internal; Phase 6 is not an opportunity to rewrite those cards.

## 3. Product goals and non-goals

### Goals

- One intentional action to switch between Reference and Playbooks from the shared header.
- Resume the previous query, location, relevant scroll position and workflow progress.
- Make the current phase and next available action obvious.
- Open an exact reference card without leaving the workflow or losing a completed checklist.
- Support branching, revisiting steps and explicit checkpoints without pretending all methodologies are linear.
- Preserve the current design language, mobile usability and existing command behavior.

### Non-goals

No command execution, terminal integration, automatic findings, inferred success, enforced external workflow authorization, collaboration server, account system, cross-device synchronization, catalog expansion, copied command library or code changes in this design phase. No automatic selection of testing steps based on target data. No new persistent storage of target addresses, credentials, command output or sensitive engagement notes is proposed.

## 4. Entry point and navigation — three architectural options

### Option A — Dedicated routes + contextual inspector (recommended)

Two first-class navigation destinations. Reference remains at the current home and existing tool routes. Playbooks has its own library and detail pages (illustrative paths: `/playbooks/`, `/playbooks/<id>.html`). Shared header, theme, favorites and starfield remain familiar.

Desktop:
```text
+------------------------------------------------------------------+
| PwnRef   [Reference | PLAYBOOKS]  [Find playbooks...]   Theme  *  |
+-------------+----------------------------------+-----------------+
| Library     | Methodology title                | Command inspector|
|             | Overview / progress              |                  |
| Phase list  |  [Phase 1]--[Phase 2]--[Phase 3]  | Existing card    |
| > Phase 1   |                                  | Code / Copy / *   |
|   Phase 2   |  [x] Step A                      | Description      |
|   Phase 3   |  [ ] Step B  [View reference] ---> Technical details |
|             |  [ ] Checkpoint                   |          Close X |
+-------------+----------------------------------+-----------------+
```

The inspector is closed by default; the central column uses its space until opened. At widths where three columns would compress content, the phase navigator collapses or the inspector becomes modal.

**Pros:** native URLs, browser history, bookmarking, clean separation of search intent, roomy workflow canvas, fits current static build, easy to test independently.  
**Cons:** requires explicit restoration of reference state; shared navigation must be extended; layout needs a width-aware inspector.  
**Best fit:** detailed playbooks, repeated visits and long-term growth.

### Option B — FAB or explicit header action + full-screen overlay

Reference remains mounted. A labeled launch control opens a modal playbook workspace over it. The FAB is a possible launch treatment, not the only discoverable entry.

```text
+------------------------------------------------------------+
| Reference search results (mounted underneath)              |
|                                            [Playbooks] FAB |
+------------------------------------------------------------+
                  opens
+------------------------------------------------------------+
| Playbooks workspace                                  [X]   |
| [Library]   [Current playbook]    [Progress]                |
| Phase navigator | Steps | Reference inspector              |
+------------------------------------------------------------+
```

**Pros:** closing restores reference DOM and scroll naturally; quick temporary access; visually immersive.  
**Cons:** a long-running workflow behaves like a modal; browser Back/deep links need explicit design; overlay stacking and focus traps complicate favorites and card dialogs; a FAB competes with existing back-to-top on small screens.  
**Best fit:** brief checklists or a lightweight helper, not the default for full methodologies. If selected, use a labeled header entry as the accessible primary trigger rather than a floating icon alone.

### Option C — Persistent split workspace

Reference and Playbooks are simultaneous panes with a collapsible divider; neither is subordinate.

```text
+------------------------------------------------------------+
| PwnRef              Workspace         [Search]   Theme  *  |
+----------------------------+-------------------------------+
| Reference search/results   | Playbook + phase navigator    |
| Card A                     | [x] Step A                    |
| Card B <-------------------| [ ] Step B [Reference]        |
| Card C                     | [ ] Checkpoint                |
|                            |                               |
+----------------------------+-------------------------------+
```

**Pros:** excellent for repeated cross-reference use on a large monitor; both contexts visible; flexible for expert desktop work.  
**Cons:** narrow command columns, dense competing information, independent scrolling/focus/resize complexity, weak phone experience, more substantial change to current navigation.  
**Best fit:** a later optional desktop workspace if usage proves demand. Not recommended for the initial release.

### Architecture comparison

Qualitative design assessment, not measured usability results.

| Criterion | A: Dedicated pages | B: Overlay | C: Split workspace |
|---|---|---|---|
| Discoverability | Strong | Medium unless header entry | Strong |
| Restore reference state | Requires explicit contract | Natural while mounted | Natural while mounted |
| Deep links/history | Strong | More complex | More complex |
| Long workflow readability | Strong | Medium | Medium |
| Mobile adaptation | Strong | Medium | Weak without major reflow |
| Fit to existing build | Strong | Medium | Medium/low |
| Implementation complexity | Moderate | Moderate/high | High |

### Navigation and return-state contract (applies especially to A)

The switch is a navigation landmark with two labeled links and a clear current-mode indicator, not ARIA tabs for separate documents. Logo returns to the reference home; a deliberate mode-switch returns to the last useful view instead of always going home. A playbook library page provides an obvious "Resume" entry if local progress exists. The header search label changes with mode: reference search remains global across the existing catalog, playbook search filters playbook titles/tags in its library. Search inside an open playbook is optional future scope; never silently repurpose reference query text as a playbook query.

Before leaving Reference, capture route/fragment, raw query, scroll anchor or offset, focused result/card ID when available, and relevant sidebar/disclosure state. Save only per-tab navigation context (session-scoped storage, subject to availability). Do not put raw potentially sensitive search text in the URL by default. Restore after the correct results are rendered; use stable card anchor first, offset fallback, then restore focus without a second scroll. A direct reference deep link takes precedence over stale saved state. Empty query is valid state. Explicit Clear Search must clear saved query as well.

Playbooks use a separate last-view state (playbook ID, active phase/step, expanded step and scroll anchor). Mode-switching preserves it. Progress persistence is separate from transient navigation state. Browser Back/Forward should behave as actual page navigation and close a deep-linked inspector first only if it has its own history entry; avoid synthetic history traps. Default inspector opening is transient and should not create a history entry for every click. If the user follows "Open full reference page," save the workflow context first and provide an explicit return action. On reload or unavailable storage, open the requested route normally and explain unavailable recovery only when it matters. Never restore focus to a removed element; fall back to the page heading or search input.

## 5. Workflow layout options

These layouts are independent of the navigation architecture. Choose one primary layout; do not build all three simply because they are available.

### Layout 1 — Vertical phase timeline (recommended primary)

```text
 Methodology title             3/8 required steps complete
 [=======---------]            Next: Phase 2

 Phase 1  Recon             [Complete]
   |-- [x] Step 1: objective and context
   |-- [x] Step 2: review reference
   '-- [x] Gate: required review completed
               |
 Phase 2  Enum              [In progress]
   |-- [ ] Step 3: objective     [Reference: ffuf]
   |-- [ ] Step 4: record observation
   '-- [ ] Gate: review coverage
               |
 Phase 3  Exploit           [Not started]
   '-- [ ] Step placeholder
```

Use phase headings, stable step numbers, left connector line and separate gate cards. Each step has a compact summary, optional expanded context, referenced card links and a completion control; phases collapse without losing progress. A sticky phase navigator on wide screens and a compact jump list on mobile retain orientation.

**Pros:** familiar reading order, supports long text, keyboard and phone friendly, minimal graph interpretation.  
**Cons:** long workflows need jump navigation; branching is less immediately obvious.  
**Use:** default detail view, with branch choices and cross-links represented as text.

### Layout 2 — SVG-assisted flowchart / node graph

```text
    [Phase 1] ---> <Review gate?>
                    |         |
                  continue    revisit
                    |         |
                 [Phase 2] <--+
                    |
                 [Phase 3]
```

Use SVG for connectors and decorative phase icons; nodes should be accessible HTML controls or have equivalent controls and a text representation. Selecting a node opens its corresponding step in the detail area. Edges label outcomes rather than imply automatic execution. Revisit loops and optional branches are explicit. No graph-only navigation.

**Pros:** shows dependencies, conditional paths and revisits at a glance; strong visual identity.  
**Cons:** edge routing, layout overflow, touch hit areas, reading order and keyboard navigation add complexity; dense graphs are hard on phones.  
**Use:** optional overview or compact phase navigator initially. Avoid building a full graph engine before a real workflow requires it.

### Layout 3 — Kanban / phase columns

```text
 Recon           Enum             Later phase
 +----------+    +----------+     +----------+
 | [x] A    |    | [ ] C    |     | [ ] E    |
 | [x] B    |    | [ ] D    |     | [ ] F    |
 | Gate OK  |    | Gate     |     | Gate     |
 +----------+    +----------+     +----------+
```

Columns represent phases, not generic task-status lists. Use checkboxes and status text rather than requiring drag-and-drop.

**Pros:** useful at-a-glance overview for parallel or repeatable work; good wide-screen comparison.  
**Cons:** weak narrative order, unclear dependencies, horizontal overflow, complex accessible movement.  
**Use:** optional later overview, not initial mobile detail. On narrow screens render phases vertically, not a forced horizontal board.

## 6. Checkpoints and progress interaction

Progress is self-reported, not a claim that a command ran or that an assessment succeeded. A step can be Not started, In progress, Complete or Skipped; a gate can be Pending, Met or Deferred. Completion controls are native checkboxes where binary completion suffices; optional/skipped and deferred outcomes use explicit text actions. Distinguish required and optional steps in the step label. Checking a step does not auto-check a gate, and copying a command does not mark anything complete.

Gate treatment: visually distinct bordered block with a small diamond/flag icon, a concise criterion, completion state and action to revisit prerequisite steps. A gate that is pending should explain why the next phase is not marked ready; the user can still read all phases and references. Prefer an advisory gate over a hard UI lock. If deferral is allowed, record it distinctly from completion; no need to collect sensitive free-form reasons. No bypass procedure or automatic command sequence is proposed.

Progress denominator = required applicable steps; skipped required steps are not silently counted as complete. Optional steps and gates are displayed separately (e.g. "3/8 required steps · 1/2 gates"). A phase with an unmet gate cannot display Complete even if its checklist is checked. Zero required steps should show a neutral status rather than an invented 100%. Reopening a completed step recalculates readiness; revisiting a gate does not erase unrelated work. For a conditional branch, only user-selected applicable requirements contribute; changing branch selection should not silently delete prior state.

Propose browser-local progress keyed by playbook ID, revision and stable step IDs, not target name. Keep progress separate from favorites. Default to one local progress record per playbook; multiple named sessions, export/import and cross-device sync are explicit later decisions. Provide Reset Progress with confirmation and clear local-only persistence expectations. If revision changes, preserve matching IDs, ignore deleted IDs, and mark changed/added requirements for review; never transfer completion to a different ID by title similarity. Storage failure leaves the current session usable with an explicit "Progress not saved" message. Shared computer users need a clear reset action.

## 7. Bridging playbooks and reference cards

### Proposed interaction

1. Step shows a plain, recognizable reference chip (tool name + card title; ID available as a secondary locator when needed).
2. Click opens the existing card in the inspector. Inspector heading identifies the parent phase/step and includes a close control.
3. Original command, description, Copy, favorite where supported, collapsible technical fields and actual deprecation warning render exactly as in Reference.
4. Closing returns to the same step, same scroll and the invoking reference chip. Selecting another chip replaces inspector content rather than stacking modal dialogs.
5. A secondary "Open full reference" link navigates to the canonical card destination; returning restores the playbook state.

```text
 Step B
 Objective / short explanation
 References: [ffuf · reference card] [another card]
                       |
                       +----> Inspector
                              From: Phase 2 / Step B
                              Existing card title [Copy] [*]
                              [Original command]
                              Original description
                              > Technical details
                              [Open full reference] [Close]
```

The connector is a visual association, not a requirement to execute the command. A step may link several cards; open one at a time and list the related choices on the step. Do not embed full cards repeatedly in every step.

### Reference identity and behavior

Playbooks should point to existing variant/card IDs; use a canonical group ID only when the user deliberately needs to choose among variants. The existing card registry is authoritative. Preserve literal clipboard bytes and the original favorite identity. Render instance-specific DOM IDs for inspector/search/mirror copies while retaining the underlying card ID; avoid collisions with the main document. An unknown or removed reference should show "Reference unavailable" with a route to Reference search, not a fabricated command or automatic similar match. A future validation rule should reject broken card references before release. Opening the inspector must not mark progress or navigate the underlying workflow.

Desktop: non-modal complementary inspector when there is space, with independent scroll, accessible label and optional sticky header. Do not trap focus in a non-modal pane. Mobile: a single modal sheet or full-screen inspector with focus containment, Escape/close, background inertness and scroll restoration. Only one modal surface at a time; coordinate with existing sidebar and favorites. Copy uses existing feedback; favorite updates must synchronize with the rest of the app.

## 8. Visual system and motion

Retain dark violet space identity, light theme, typography (DM Sans for reading, JetBrains Mono for command text, existing display type where appropriate), theme tokens and interactive starfield. Use translucent surfaces where contrast remains sufficient; command and long-text surfaces should prioritize readability over background effects. Avoid adding a third palette or status-colored visual noise. Use text plus shape/icon for status, not color alone: current phase has a visible outline and label, completed step has a check, gate has a diamond, skipped/deferred has a distinct marker. Genuine deprecation warnings keep existing styling. No review-status badges or source lists return to the cards.

Suggested SVGs:
- Compact phase path with circular phase markers, connected lines and labeled gate diamonds. Responsive viewBox, theme-colored strokes, no baked-in text needed when labels are HTML.
- Small consistent line icons for phase, reference link and checkpoint. Decorative SVGs hidden from assistive technology; meaningful diagram has a text equivalent and controls.

Two proposed motion treatments:
1. Progress fill transitions over approximately 200–250 ms when the user checks a step; the numerical value updates immediately. No continuous pulsing or celebratory animation.
2. Expand/collapse or inspector entry uses short opacity/position motion (approximately 150–200 ms), without moving the surrounding workflow unexpectedly. Preserve scroll and focus; avoid animating every card on render.

Respect reduced-motion preference for new transitions and keep existing starfield behavior unchanged. No new animation toggle. Motion is supplemental, never required to understand state. Print view may remove background effects and show the current playbook's readable content.

## 9. Responsive behavior

Breakpoints below are proposed starting points for testing, not final measured thresholds. Existing layout switches near 900px; refine according to available content width, not device brand.

| Available width | Playbook layout | Reference inspector |
|---|---|---|
| Wide desktop, roughly 1200px+ | Phase navigation + central timeline | Right pane, roughly 340–420px; central column must remain readable |
| Compact desktop/tablet | Collapsible phase navigator, full central timeline | Modal side sheet or full-width temporary panel if pane would crowd content |
| Phone, roughly below 600px | Single-column phases, compact mode switch, phase jump and progress | Bottom sheet for short inspection; expand to full screen for long code/details |

Mobile example:
```text
+--------------------------+
| PwnRef       Theme   *   |
| [Reference | PLAYBOOKS] |
| [Find playbooks...]     |
+--------------------------+
| Title    3/8 complete   |
| [Phase jump v]          |
| Phase 2                 |
| [ ] Step B              |
| [View reference]        |
| [ ] Review checkpoint   |
+--------------------------+
           opens
+--------------------------+
| Reference          [X]  |
| From Phase 2 / Step B   |
| Command title   [Copy]  |
| [Code ...]              |
| > Technical details     |
| [Open full reference]   |
+--------------------------+
```

Use a visible close button, not a gesture-only sheet. Respect safe-area insets and virtual keyboard; no fixed-height sheet that clips code or focus. Aim for 44px touch targets for primary controls. Ensure narrow-screen text wraps and code remains selectable/copyable without page-level horizontal scroll. Do not put a FAB above the existing back-to-top control. At 320px and enlarged text, permit stacking controls and remove optional decoration before compressing content. A full-screen inspector should be the fallback whenever a sheet cannot accommodate readable content.

## 10. Accessibility, performance and failure handling

Design targets (to be tested, not certified): semantic headings and landmarks; labeled native checkboxes/details/buttons; keyboard-only navigation; visible focus; appropriate light/dark contrast; screen-reader progress announcements without excessive repeated messages; reduced-motion behavior; zoom/reflow at 200% and narrow viewport; no focus hidden under sticky header or modal. Text alternative for diagrams, readable linear order, and no reliance on hover or color.

Reuse static generation and existing card registry. Do not introduce a graph runtime, new client framework or backend for the initial design. Load playbook-specific data only where needed; measure generated payload, interaction responsiveness and memory before deciding on lazy loading or more advanced visualization. Keep the reference lookup free of playbook progress processing. No third-party analytics or target-data transmission is proposed.

Failure cases: unavailable storage; stale saved state; unknown playbook or card ID; empty search; changed revision; reset progress; interrupted navigation; multiple open tabs; narrow viewport; keyboard-only user; theme change while inspector open; copying/favoriting a card with a duplicate rendered instance. For each, favor predictable fallback and preservation of the original reference experience.

## 11. Approval criteria and future test plan

All checks below are proposed for after owner approval. Nothing here claims a prototype or browser test has already run.

| Scenario | Acceptance criterion |
|---|---|
| Switch modes with a populated reference search | Return restores exact query, matching result set, visible anchor/scroll and sensible focus. |
| Open a playbook via a direct link | Correct title/step appears without requiring a prior reference session. |
| Repeated card inspection | Open/close several references, copy and favorite; workflow position and checklist remain unchanged. |
| Reference integrity | All 388 existing cards retain IDs, original commands, descriptions, literal copy values, existing favorite eligibility and warning behavior. |
| Checklist | Check, uncheck and revisit steps; progress denominator and gate readiness update consistently; copying never checks a step. |
| Gate | Pending gate is distinct from completion; all content remains readable; deferral is explicit. |
| Reload and revision | Stable IDs restore appropriate progress; missing storage/obsolete IDs fail gracefully. |
| Unknown reference | Visible unavailable state, no fabricated substitute; release validation catches unresolved IDs. |
| Navigation | Back/Forward, explicit return, keyboard Escape and focus restoration work without trapping the user. |
| Desktop and phone | Test 320, 390, 768, 1024 and 1440px, both themes; no clipped controls, page overflow or unreadable command inspector. |
| Accessibility | Test keyboard-only, screen-reader announcements, 200% zoom, reduced motion and contrast. |
| Regression | Existing build/phase tests remain meaningful and pass with justified additive expectations; no weakened original-content invariants. |

Suggested prototype evaluation after approval: use a small representative playbook with generic sample steps, one gate, one optional branch and two existing reference links. Ask the owner to find a step, inspect a card, copy it, return to the previous query and resume progress. Compare completion, errors and perceived friction against an overlay alternative before expanding the number of playbooks. Do not interpret prototype success as complete usability coverage.

## 12. Decision register — owner approval required

| Decision | Recommended default | Other viable choice |
|---|---|---|
| Navigation | A: separate routes with header switch | B: full-screen overlay; C: split workspace |
| Workflow layout | Timeline + compact SVG overview | Graph-first; Kanban |
| Desktop inspector | Non-modal right pane when space permits | Modal side sheet |
| Mobile inspector | Bottom sheet with full-screen fallback | Always full screen |
| Gate semantics | Advisory, explicit met/deferred state | Hard lock (not recommended) |
| Persistence | Local progress; per-tab navigation recovery | Session-only progress; later multiple sessions |
| Motion | Progress fill + short disclosure transition | Minimal/no new motion |
| Initial content scope | One representative playbook for UX acceptance, then expand | Larger batch only after design acceptance |

**Recommended approval package:** A + timeline + SVG phase overview + responsive inspector + advisory gates + local progress. These are proposed defaults, not decisions made on the owner's behalf.

If approved, implementation planning should be separately authorized. No branch, source-code changes, schema migration, actual playbook content, or deployment configuration changes are part of this report. Stop at design review.

## Appendix A — Evidence and Thinking methods

Inspected source at baseline `8469a54f3177be6cef145b81273444a656962974`:

| Repository path | Blob SHA |
|---|---|
| [site/layout.html](../site/layout.html) | be5c6490719daa1e9aeaf6ca2018376e14fe225d |
| [site/search.js](../site/search.js) | 2529703e8fe00548d10969258e701a48979d9ce1 |
| [site/navigation.js](../site/navigation.js) | d85ef0776f6302535597fbd3b22e84069e480641 |
| [site/model.mjs](../site/model.mjs) | ab7296e54c26c12cf894225e83f0cf615b0ce6cd |
| [site/ui.js](../site/ui.js) | e06b477faebee7170a09639c094ac74f1c23429e |
| [site/favorites.js](../site/favorites.js) | 0e074daaee794a88b767b68fca7e256cca095277 |
| [build.mjs](../build.mjs) | 26a1cfdc2e2b74652875aba2b29c3f74af2e296b |
| [vercel.json](../vercel.json) | 58c736ea0725b0218377551c62fef6e398988e1b |

Thinking system procedures consulted from `M0stafaAhmed/ChatGPT-Thinking@main`:
- ART-DESIGN-01 / SUB-033-01, blob b9889e3f8a321ff0c6e49bd2d6a3f120a5cf3616 — information hierarchy, audience task, layout alternatives, accessibility.
- SW-ARCH-01 / SUB-009-03, blob bece824aacc731fb87245b2854059537da918212 — existing boundary, state ownership, reuse contracts, failure paths, minimal change.
- SW-TEST-01 / SUB-009-12, blob 53b80a660718d3e0b2c1abdef3f93a60d6ac939a — independent acceptance criteria, content invariants and future negative tests.

These are project-authored reasoning procedures, not evidence of runtime execution. The architecture comparisons, viewport thresholds, interaction timings and persistence choices are design hypotheses awaiting owner approval and browser validation.
