# Phase 4 — source reconciliation

Baseline `657764f57a97e9c11ee60968e96a9742ebaca58c`. Owner approved grouping without consolidation and one branch-only integration commit. All five reference files retained verbatim at pinned source blobs. Original PwnRef tool modules remain unchanged. The 18 Phase 1 families are adjacency tags, not equivalence classes. Canonical groups are lookup relationships only; singleton entries preserve distinct objectives. Zero merges, deletions or command rewrites. The condensed Phase 1 map provided the independent identity/span oracle. No security procedure executed.

## Methods

- SEC-AUTO-01: original provenance and literal preservation.
- SEC-NET-01: separate network protocol, scope and discovery effects.
- SEC-WEB-01: separate request observations, state and identity effects.
- SW-ARCH-01: integrate with the existing static catalog and directory.
- SW-TEST-01: baseline comparison, identity checks and negative controls.
- ACC-AUDIT-01: adapted full-population reconciliation; not a financial audit.

## Family reconciliation

### Nmap and service discovery

TCP/UDP, host discovery, service checks and vulnerability scripts differ; Masscan and protocol-specific checks stay independent.

**Grouped variants (no merges):**

- `CANON-nmap-service-discovery`: `PW-nmap-02`, `PW-nmap-03`, `PW-nmap-06`, `PW-nmap-07`, `PW-nmap-08`, `PW-nmap-10`, `R14`, `R14.E01`. TCP/service discovery variants differ in scan selection, coverage, privilege or options; the narrow Codex baseline remains distinct.
- `CANON-remote-tls-observation`: `P10.E03`, `P13.E01`. Remote TLS observation with distinct protocol context and diagnostic purpose; local certificate inspection separate.

**Kept separate:** `PW-nmap`, `PW-nmap-01`, `PW-nmap-04`, `PW-nmap-05`, `PW-nmap-09`, `PW-nmap-11`, `R15`, `R15.E01`, `R15.E02`, `P04`, `P04.E01`, `P04.E02`, `P04.E03`, `P04.E04`, `P10`, `P10.E01`, `P10.E02`, `P10.E04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### DNS discovery

Passive sources, certificate history, ordinary/reverse lookup, active wordlists and zone transfers are distinct.

**Grouped variants (no merges):**

- `CANON-dns-zone-transfer`: `PW-dnsrecon-02`, `PW-dnsrecon-04`. Same zone-transfer concept through different tools; not ordinary DNS lookup.
- `CANON-dns-passive-name-sources`: `R01.E01`, `R01.E02`. Passive discovery providers have different data sources and implementations.
- `CANON-dns-wordlist-discovery`: `PW-dnsrecon-03`, `PW-gobuster-03`, `T17.E01`. Shared active DNS wordlist concept; tool and options retained separately.

**Kept separate:** `PW-dnsrecon`, `PW-dnsrecon-01`, `PW-dnsrecon-05`, `R01`, `R01.E03`, `R02`, `R02.E01`, `R02.E02`, `R03`, `R03.E01`, `R03.E02`, `R03.E03`, `R03.E04`, `R03.E05`, `R03.E06`, `T11`, `T11.E01`, `T11.E02`, `T17`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Path and virtual host discovery

HTTP paths and virtual hosts are separate concepts; alternative engines, recursion and calibration remain variants.

**Grouped variants (no merges):**

- `CANON-http-path-discovery`: `PW-gobuster-01`, `PW-gobuster-02`, `PW-ffuf-01`, `PW-ffuf-02`, `PW-feroxbuster-01`, `PW-feroxbuster-02`, `R10.E02`, `T02.E01`. Alternative engines, extensions, recursion, calibration and request constraints differ.
- `CANON-http-vhost-discovery`: `PW-gobuster-04`, `PW-ffuf-03`, `R10.E03`. Shared virtual-host discovery objective; distinct engines and scope controls.

**Kept separate:** `PW-feroxbuster`, `R10`, `R10.E01`, `R10.E04`, `T02`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### HTTP evidence and proxy

Headers, controlled requests, proxy setup, evidence and state checks remain separate operations.

**Grouped variants (no merges):**

- `CANON-http-controlled-comparison`: `W01.E02`, `W01.E03`. Baseline and one-variable request are separately retained comparison roles, not interchangeable requests.

**Kept separate:** `PW-nikto-03`, `PW-sqlmap-03`, `PW-burp`, `PW-whatweb-02`, `W01`, `W01.E01`, `W01.E04`, `W01.E05`, `W10`, `W10.E01`, `W10.E02`, `W11`, `W11.E01`, `T13`, `T13.E01`, `B01`, `B01.E01`, `B01.E02`, `B01.E03`, `B06`, `B06.E01`, `B06.E02`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### HTTP inventory vs scanners

Fingerprinting and inventory do not establish vulnerability; template, platform and tool-specific checks remain distinct.

**Grouped variants (no merges):**

- `CANON-http-scanner-nikto`: `PW-nikto-01`, `PW-nikto-02`. Same tool and scanning objective with distinct invocation coverage.

**Kept separate:** `PW-nmap-09`, `PW-whatweb-01`, `R05`, `R05.E01`, `R05.E02`, `R05.E03`, `R11`, `R11.E01`, `R11.E02`, `P01`, `P01.E01`, `P01.E02`, `P02`, `P02.E01`, `P02.E02`, `P02.E03`, `P03`, `P03.E01`, `P03.E02`, `P03.E03`, `P03.E04`, `P03.E05`, `P03.E06`, `P03.E07`, `P03.E08`, `P03.E09`, `P03.E10`, `P03.E11`, `P04`, `P04.E01`, `P04.E02`, `P04.E03`, `P04.E04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### SQLMap

Detection, saved request, data enumeration and OS-access procedures remain separate.

**Grouped variants (no merges):**

- `CANON-sqlmap-input-detection`: `PW-sqlmap-01`, `PW-sqlmap-05`, `W05.E01`. Input testing with different request methods, parameters and constraints; data-enumeration and OS-access records remain independent.

**Kept separate:** `PW-sqlmap`, `PW-sqlmap-02`, `PW-sqlmap-03`, `PW-sqlmap-04`, `W05`, `W05.E02`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### LDAP and identity inventory

LDAP base, bind identity, transport and enumeration scopes differ; SID enumeration remains independent.

**Grouped variants (no merges):**

- `CANON-ldap-directory-reads`: `PW-ldapsearch-01`, `PW-ldapsearch-02`, `T12.E01`. Read-oriented directory queries with distinct identity, base and scope; credential-specific queries not merged.
- `CANON-remote-tls-observation`: `P10.E03`, `P13.E01`. Remote TLS observation with distinct protocol context and diagnostic purpose; local certificate inspection separate.

**Kept separate:** `PW-ldapsearch`, `PW-ldapsearch-03`, `PW-crackmapexec-03`, `PW-impacket-06`, `P10`, `P10.E01`, `P10.E02`, `P10.E04`, `T12`, `T12.E02`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Metasploit and advisory review

Advisory lookup, module review and execution/payload-related records remain separate.

**Grouped variants (no merges):**

- `CANON-advisory-search`: `PW-searchsploit-01`, `PW-searchsploit-04`. General lookup versus CVE-specific lookup; retrieval/execution records separate.
- `CANON-framework-metadata-review`: `T10.E02`, `T10.E03`. Different module metadata views within review; execution remains separate.

**Kept separate:** `PW-searchsploit`, `PW-searchsploit-02`, `PW-searchsploit-03`, `PW-metasploit`, `PW-metasploit-01`, `PW-metasploit-02`, `PW-metasploit-03`, `PW-metasploit-04`, `PW-metasploit-05`, `PW-metasploit-06`, `P03`, `P03.E01`, `P03.E02`, `P03.E03`, `P03.E04`, `P03.E05`, `P03.E06`, `P03.E07`, `P03.E08`, `P03.E09`, `P03.E10`, `P03.E11`, `T10`, `T10.E01`, `T10.E04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Authentication and verifier assessment

Verifier type, online/offline behavior, protocols, credential use and wordlist preparation are distinct.

**Grouped variants (no merges):**

- `CANON-john-wordlist-verification`: `PW-john-01`, `PW-john-02`. Different rules and verifier-selection behavior; retain both command texts.
- `CANON-jwt-local-inspection`: `W17.E01`, `B03.E01`. Local inspection and comparison through different interfaces; offline secret assessment remains separate.

**Kept separate:** `PW-crackmapexec-05`, `PW-crackmapexec-06`, `PW-hydra`, `PW-hydra-01`, `PW-hydra-02`, `PW-hydra-03`, `PW-hydra-04`, `PW-hashcat`, `PW-hashcat-01`, `PW-hashcat-02`, `PW-hashcat-03`, `PW-hashcat-04`, `PW-john`, `PW-john-03`, `PW-john-04`, `PW-cewl`, `PW-cewl-01`, `PW-cewl-02`, `T08`, `T08.E01`, `T09`, `T09.E01`, `T09.E02`, `B03`, `B03.E02`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Artifact/secret triage

Owned local script/artifact review and broader file/credential searches remain separate.

**Grouped variants (no merges):**

None; independent records retained.

**Kept separate:** `PW-find-03`, `PW-find-05`, `PW-find-06`, `R09`, `R09.E01`, `R09.E02`, `R09.E03`, `R09.E04`, `R09.E05`, `R09.E06`, `R09.E07`, `P12`, `P12.E01`, `P12.E02`, `P12.E03`, `P12.E04`, `P12.E05`, `P12.E06`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Host inspection

Permission, local account, scheduling and privilege checks are distinct; no direct Codex equivalent.

**Grouped variants (no merges):**

- `CANON-host-suid-inspection`: `PW-find-01`, `PW-find-04`. Same local permission-bit inspection concept; different selection/detail output.

**Kept separate:** `PW-find-07`, `PW-find-08`, `PW-find-09`, `PW-privesc-02`, `PW-privesc-04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Provider-resource tools

Candidate observations are not proof of resource ownership or claimability; separate tools and their evidence contracts.

**Grouped variants (no merges):**

- `CANON-subzy-resource-candidates`: `R12.E03`, `T16.E01`. Same tool family, but invocation settings and review contract differ; no exact equivalence assumed.
- `CANON-subjack-resource-candidates`: `R12.E04`, `T16.E02`. Same tool family, but invocation settings and review contract differ; no exact equivalence assumed.

**Kept separate:** `R12`, `R12.E01`, `R12.E02`, `R12.E05`, `T16`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### API schema / wordlists

Fingerprinting, schema inventory, wordlist execution and unresolved tool compatibility are separate.

**Grouped variants (no merges):**

- `CANON-http-path-discovery`: `PW-gobuster-01`, `PW-gobuster-02`, `PW-ffuf-01`, `PW-ffuf-02`, `PW-feroxbuster-01`, `PW-feroxbuster-02`, `R10.E02`, `T02.E01`. Alternative engines, extensions, recursion, calibration and request constraints differ.

**Kept separate:** `PW-burp`, `W08`, `W08.E01`, `W08.E02`, `W08.E03`, `W09`, `W09.E01`, `W09.E02`, `W09.E03`, `W09.E04`, `W09.E05`, `T01`, `T01.E01`, `T01.E02`, `T15`, `T15.E01`, `T15.E02`, `T15.E03`, `T15.E04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Browser/identity review

Browser instrumentation, identity comparisons, token inspection, origin policy and fixture types have separate effects.

**Grouped variants (no merges):**

- `CANON-object-access-controlled-requests`: `W02.E02`, `W02.E03`, `W02.E04`. Different account/control roles; all remain distinct evidence inputs.
- `CANON-jwt-local-inspection`: `W17.E01`, `B03.E01`. Local inspection and comparison through different interfaces; offline secret assessment remains separate.

**Kept separate:** `PW-burp`, `W02`, `W02.E01`, `W02.E05`, `W10`, `W10.E01`, `W10.E02`, `W17`, `W17.E02`, `W18`, `W18.E01`, `W18.E02`, `W18.E03`, `T03`, `T03.E01`, `T03.E02`, `T03.E03`, `T05`, `T05.E01`, `T05.E02`, `B02`, `B02.E01`, `B02.E02`, `B03`, `B03.E02`, `B04`, `B04.E01`, `B04.E02`, `B07`, `B07.E01`, `B07.E02`, `B07.E03`, `B07.E04`, `B07.E05`, `B07.E06`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Certificate diagnostics

Remote TLS diagnosis, local certificate inspection and SSH-key use are not equivalent.

**Grouped variants (no merges):**

- `CANON-remote-tls-observation`: `P10.E03`, `P13.E01`. Remote TLS observation with distinct protocol context and diagnostic purpose; local certificate inspection separate.

**Kept separate:** `PW-ssh-01`, `PW-whatweb-02`, `P13`, `P13.E02`, `P13.E03`, `P13.E04`, `T07`, `T07.E01`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Object review

Provider, identity, known-object read, listing, version metadata and write/cleanup are distinct.

**Grouped variants (no merges):**

None; independent records retained.

**Kept separate:** `P05`, `P05.E01`, `P05.E02`, `P05.E03`, `P06`, `P06.E01`, `P06.E02`, `P06.E03`, `P07`, `P07.E01`, `P07.E02`, `P07.E03`, `P07.E04`, `P07.E05`, `P07.E06`, `P07.E07`, `P07.E08`, `P07.E09`, `P07.E10`, `P07.E11`, `P07.E12`, `P07.E13`, `P07.E14`, `P09`, `P09.E01`, `P09.E02`, `P09.E03`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Transfer

Transfer direction, protocol, serving, retrieving, upload and execution differ.

**Grouped variants (no merges):**

- `CANON-remote-tls-observation`: `P10.E03`, `P13.E01`. Remote TLS observation with distinct protocol context and diagnostic purpose; local certificate inspection separate.
- `CANON-http-file-retrieval`: `PW-scp-03`, `PW-scp-04`, `PW-scp-05`. Different client and platform for retrieval; server setup, upload and in-memory execution remain separate.

**Kept separate:** `PW-netcat-05`, `PW-scp`, `PW-scp-01`, `PW-scp-02`, `PW-scp-06`, `W13`, `W13.E01`, `W13.E02`, `W13.E03`, `P10`, `P10.E01`, `P10.E02`, `P10.E04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

### Forwarding/pivoting

Fixed forwarding, dynamic proxies, reverse tunnels and relay arrangements remain distinct.

**Grouped variants (no merges):**

None; independent records retained.

**Kept separate:** `PW-chisel`, `PW-chisel-01`, `PW-chisel-02`, `PW-chisel-03`, `PW-socat-03`, `PW-ssh-02`, `PW-ssh-03`, `PW-ssh-04`. Each remains a singleton canonical entry; see original labels and locators in the catalog.

## Other original identities

The 18 families are the Phase 1 overlap review, not an exhaustive taxonomy. 171 identities outside the overlap tags remain in independent entries; no forced grouping.

## Review items (not edits)

- W09.E03 and T15: Phase 1 Kiterunner identity/flag compatibility unresolved; retain the withdrawal and exact source.
- R04 scope-filter helper and B07 browser-probes asset are referenced but outside the five authorized files. References remain exact; no executable helper or asset import, and no runtime-readiness claim.
- PW-crackmapexec, PW-impacket, PW-evil-winrm, PW-netcat, PW-socat: installed version/platform differences remain unverified; no alias or command corrections.
- P07: compound script and all nested child spans retained; read/write/cleanup remain distinct; no execution.
- PW-burp, PW-aircrack: original non-card content retained.
- Historical PUBLIC/REVIEW/HOLD values remain provenance metadata and review flags, not exclusion rules. No independent upstream compatibility tests performed.

## Architecture decision

Use the existing static source-directory route and escaped literal text; keep current pages, helpers and layout. The old input manifests are immutable source oracles. The active catalog holds their data, exact Codex file snapshots and canonical associations; original PwnRef HTML remains source content. No executable adapter or backend added. External helpers remain documented dependencies. No forced folder placement or new architecture required for a reference-only import.

## Presentation correction

The owner rejected raw-Markdown source browsing as integration. All grouping decisions and underlying catalog data remain unchanged. `data/card-placement.json` defines a primary tool/topic page for each source group; direct shared canonical relationships receive visible related card mirrors on other existing tool pages. T10 is on Metasploit; R14 on Nmap; W05 on SQLMap; T12 on LDAP; B01–B08 on Burp. 21 new topic pages provide navigation for unmatched groups. Same card classes, copy/favorite handlers, literal source text, formatted original context, original locators and canonical metadata. Notes are distinguished from executable examples. No new technical procedure, no command rewrite or merge. Old source URLs retained only as compatibility redirects.
