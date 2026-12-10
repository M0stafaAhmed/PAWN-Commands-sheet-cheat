# Phase 6 — Pilot implementation

Owner approved the design and constrained gates to visual indicators. This pilot adds static Playbook routes, shared mode navigation, vertical timeline, SVG-connected phase links, a desktop non-modal fixed inspector / mobile modal bottom sheet, browser-local completion records and session-scoped mode restoration. The desktop inspector overlays the right edge rather than reflowing the timeline, preserving document scroll. All phase links remain available regardless of completion.

The three pilots derive assessment organization, controlled evidence interpretation and review concepts from the pinned Codex references recorded in `data/playbooks.json`. The AD pilot is an adaptation of general engagement, service-protocol and evidence logic, not a source-authored full AD exploitation procedure. The web and AD pilots contain bounded review steps, not operational exploitation or credential-access chains. No new command strings or payloads are introduced; each reference has the original card and canonical IDs and is rendered from the existing registry. The original Phase 5 catalog is unchanged.

Progress is local to the browser and revision; changed revisions reset prior completion rather than silently transferring it. No target addresses, secrets or raw assessment evidence are stored in progress. Search text is session-scoped navigation state, not a URL parameter. Missing storage fails gracefully. Gates are derived visual notices only. Tests cover static generation, reference mapping, unchanged reference HTML apart from shared navigation, and state helper behavior. Native browser acceptance is separate.

## Content expansion candidate

See [methodology coverage report](phase6-methodology-coverage.md) for seven-playbook metrics, gaps, Thinking provenance and acceptance boundaries. Owner rejected pilot content sufficiency; UI approval does not imply approval of expanded content. Revision increments reset the three revised pilots' completion state.
