# Phase 5 — deprecation register (INCOMPLETE)

Reviewed 2026-12-10. This checkpoint is not an exhaustive catalog audit. Original commands and descriptions are unchanged.

| Card ID | Issue | Modern alternative | Primary evidence |
|---|---|---|---|
| PW-privesc-04 | WMIC is deprecated since Windows 10 21H1; Microsoft documents its removal from current Windows releases. Use supported PowerShell CIM/WMI management for legitimate administrative inventory. | PowerShell CIM/WMI management | [upstream](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wmic), [upstream](https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features/) |
| PW-scp-06 | System.Net.WebClient is obsolete in .NET 6+ (SYSLIB0014); this is not a blanket removal from Windows PowerShell. HttpClient is Microsoft's supported .NET networking replacement. | HttpClient for maintained networking code | [upstream](https://learn.microsoft.com/en-us/dotnet/core/compatibility/networking/6.0/webrequest-deprecated) |

## Coverage

- 19/388 cards have all five fields and sources. 3 additional cards have a verified warning only; remaining entries are not represented as reviewed.
- `warning_flag: null` is used only on the reviewed rows where no deprecation was identified in the consulted documentation. It is not proof of all versions' compatibility.
- No command was executed; documentation review is separate from runtime validation. The register must be completed before release.

## Wave 1A — review checkpoint (2026-12-10)

- 35 additional cards reviewed; no new deprecation identified in this batch.
- `P12.E03`: VERIFICATION_FAILED; exact ripgrep behavior still requires review. Original retained.
- Technical clarification: `PW-find-02` uses current-user writability, not world-writability; `PW-find-04` uses filename-sensitive default xargs parsing. These are not deprecations; originals remain unchanged.

## Wave 1 continuation — 2026-12-10

- 69 additional full card reviews; no new tool/flag deprecation established. The prior WebClient warning remains on `PW-scp-06`, now fully reviewed.
- `P12.E03` resolved using the upstream ripgrep guide (line-number, case-insensitivity and default filtering sections).
- Technical clarification (not a deprecation of `-oA`): Nmap's grepable output component is deprecated; XML is the supported extensible alternative. Affected current `-oA` cards include `PW-nmap-06`, `PW-nmap-07`, `PW-nmap-08`, `PW-nmap-10`, `R14.E01`. [Upstream](https://nmap.org/book/man-output.html).
- `PW-netcat-02`: `-e` is implementation-dependent, not a universally supported shell option. [OpenBSD manual](https://man.openbsd.org/nc), [traditional manual](https://manpages.debian.org/trixie/netcat-traditional/nc.traditional.1.en.html).
- `PW-scp-05`: Microsoft explicitly discourages production use of certutil, and the documented URLCache syntax does not establish the shown general-download destination behavior. [Upstream](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil).
- `R02.E01`: the crt.sh operator describes the JSON identity-search interface as undocumented and unstable, not formally deprecated. [Operator explanation](https://groups.google.com/g/crtsh/c/IIb3h_v-P20/m/PJfiOc5PFQAJ).

Unresolved cards (not counted as reviewed):
- `P04.E04` — REVIEW_PENDING: Framework-specific proof conditions require an applicable official .NET processing-path source, not a general HTTP reference.
- `P10.E04` — REVIEW_PENDING: Multiple LDAP, authentication and framework references require separate verification.
- `P13.E04` — REVIEW_PENDING: Nine distinct primary references not all independently checked in this checkpoint.
- `PW-snmpwalk-01` — VERIFICATION_FAILED: Upstream repository reached, but exact input option and installed variant not fully checked.
- `PW-dnsrecon-02` — VERIFICATION_FAILED: Current upstream README did not establish the exact axfr CLI mode.
- `PW-dnsrecon-03` — VERIFICATION_FAILED: Exact current mode and wordlist flag combination not established.
- `R07.E03` — VERIFICATION_FAILED: The consulted current Katana references did not establish the exact redirect-control option; no replacement guessed.
- `R13.E06` — VERIFICATION_FAILED: Official Google help established site: but not the exact inurl: operator.
- `R13.E07` — VERIFICATION_FAILED: Official Google help documents filetype: but did not establish ext: as a supported alias.
- `R13.E08` — VERIFICATION_FAILED: CLI search documentation fetch failed; exact fields option not verified.
- `R13.E10` — REVIEW_PENDING: All listed provider-specific capabilities were not independently verified.
- `T11.E02` — VERIFICATION_FAILED: Current Amass README did not establish compatibility of this major-version help invocation.
- `T17.E01` — VERIFICATION_FAILED: Current upstream documents broader behavior including a zone-transfer attempt; exact Python/flags compatibility not fully checked.

## Wave 2A/B — 2026-12-10

- 82 additional full card reviews. No newly established tool/flag deprecation; unresolved compatibility checks remain below.
- `PW-gobuster-03`: current upstream README uses a different DNS domain shorthand; legacy alias support not established. Original retained. [Upstream](https://github.com/OJ/gobuster).
- `W10.E02`: the original label says preflight comparison, but the actual command sends an Origin header without an OPTIONS request. This is a technical clarification, not a deprecation. [Fetch standard](https://fetch.spec.whatwg.org/).
- `W04.E01`: duplicate JSON object member handling varies across implementations. [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html).
- `PW-whatweb-01`: aggression level 3 can send additional requests; it is not a passive fingerprint. [Upstream](https://github.com/urbanadventurer/WhatWeb).
- `R11.E01`: validation is not a guarantee of template safety or a vulnerability finding. [Upstream](https://docs.projectdiscovery.io/opensource/nuclei/running).

Unresolved cards (not counted as reviewed):
- `PW-cewl-02` — VERIFICATION_FAILED: Exact current --stdout behavior and bundled rule-file path not fully established by consulted upstream sources.
- `PW-feroxbuster-02` — VERIFICATION_FAILED: Detailed current command-line documentation fetch failed; all shown flags not independently checked.
- `PW-gobuster-03` — VERIFICATION_FAILED: Current README uses different DNS domain shorthand; exact legacy alias support not established from the attempted CLI source.
- `R09.E06` — VERIFICATION_FAILED: Upstream package README confirms URL extraction, but exact CLI output format/argument behavior not reconciled; CLI README retrieval failed.
- `R09.E07` — REVIEW_PENDING: Exact identities and current behavior of both named remote-fetch alternatives not independently established.
- `T02.E01` — VERIFICATION_FAILED: Current detailed argument documentation not retrieved; exact flags require further review.
- `W09.E04` — REVIEW_PENDING: The precise sj executable identity and version-specific help behavior not established.
- `B07.E04` — REVIEW_PENDING: Actual local browser fixture implementation not inspected; standard browser docs cannot verify project-specific behavior.

## Wave 2C / 3A — 2026-12-10

- 77 additional complete card reviews; no newly confirmed tool/flag deprecations. Original commands retained.
- `T15.E03`: upstream Kiterunner documentation is accessible now; this does not resolve installed-binary compatibility or revoke the original withdrawal. [Upstream](https://github.com/assetnote/kiterunner).
- `P06.E02`: version listing requires distinct authorization and is not supported for S3 directory buckets. [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/list-object-versions.html).
- `P07.E05`, `P07.E09`, `P07.E10`: conditional operations have versioning/permission-dependent behavior and deletion may be irreversible; the original fixture procedure has not been runtime-tested against AWS. [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/delete-object.html).
- `W17.E01`: decoding is not cryptographic verification; private claims are sensitive. [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html).
- `P03.E04`: Elasticsearch Serverless version metadata has different semantics from traditional deployments. [Vendor API](https://www.elastic.co/docs/api/elasticsearch/operation/operation-info).

Unresolved cards (not counted as reviewed):
- `B01.E03` — REVIEW_PENDING: LinkDumper and BurpJSFinder exact upstream identities not established.
- `T03.E03` — REVIEW_PENDING: Browser-profile-specific implementation and cleanup evidence not independently established.
- `T04.E01` — VERIFICATION_FAILED: Upstream project reached; exact Python 3 runtime compatibility remains unresolved.
- `T05.E02` — REVIEW_PENDING: All named alternative projects and behavior not independently checked.
- `T15.E04` — REVIEW_PENDING: Installed version, forwarded-header behavior and external timeout contract not verified.
- `T18.E02` — REVIEW_PENDING: Every referenced project's current documentation not separately reconciled.
- `P03.E02` — VERIFICATION_FAILED: Exact Jenkins route not established from retrieved official documentation.
- `P03.E07` — REVIEW_PENDING: Deployment-dependent Mura route requires vendor or owner evidence.
- `P03.E08` — VERIFICATION_FAILED: Exact phpBB route not established from retrieved official documentation.
- `P08.E02` — REVIEW_PENDING: Exact enumerate-iam upstream project and version not independently established.

## Wave 3B / 3C — 2026-12-10

- 25 additional complete documentation reviews within the supported administrative, defensive and local-inspection scope. No additional operational details were added to credential interception, credential dumping/reuse, brute-force, payload-generation or reverse-shell examples. Original cards retained. Deferred cards explicitly identified below, not counted as reviewed.
- Correction: the prior WebClient deprecation warning attached to `PW-privesc-03` was unsupported by the actual original card, which invokes WinPEAS and Tee-Object, not WebClient. Removed the added warning and replaced its sources with the applicable PEASS and Microsoft documentation. The valid warning on `PW-scp-06` remains; the WMIC warning on `PW-privesc-04` also remains. Historical checkpoints are preserved.
- `PW-smbclient-05`: the current SMBMap help does not list the original uppercase `-R`. Legacy version compatibility remains unverified; no universal deprecation claim or command edit. [Upstream](https://github.com/ShawnDEvans/smbmap).
- `PW-ldapsearch-02` and `PW-ldapsearch-03`: simple bind without TLS is not transport-protected and may be rejected by current directory policy. [Microsoft](https://learn.microsoft.com/en-us/windows-server/identity/manage-ldap-signing-group-policy).
- `PW-smbclient-01`: suppressing the password prompt does not by itself prove an anonymous session. [Samba](https://www.samba.org/samba/docs/current/man-html/smbclient.1.html).

Unresolved cards (not counted as reviewed):
- `PW-ad-attacks-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential interception or relay would improve misuse capability; preserve original, restrict new material to defense and remediation.
- `PW-ad-attacks-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential interception or relay would improve misuse capability; preserve original, restrict new material to defense and remediation.
- `PW-bloodhound-02` — REVIEW_PENDING: Current SharpHound collector version and exact archive naming option not independently verified.
- `PW-crackmapexec-01` — VERIFICATION_FAILED: NetExec upstream identifies its lineage; exact current SMB sweep behavior not checked against an accessible protocol manual.
- `PW-crackmapexec-02` — VERIFICATION_FAILED: NetExec share-information documentation URL failed to load.
- `PW-crackmapexec-03` — REVIEW_PENDING: Exact user-inventory option and behavior not verified from current protocol docs.
- `PW-crackmapexec-04` — VERIFICATION_FAILED: NetExec password-policy documentation URL failed to load.
- `PW-crackmapexec-05` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-crackmapexec-06` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-crackmapexec-07` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-crackmapexec-08` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-crackmapexec-09` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-evil-winrm-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-evil-winrm-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-impacket-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-impacket-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-impacket-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-impacket-04` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-impacket-05` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-impacket-06` — REVIEW_PENDING (SOURCE_PENDING): Exact operation not independently established in this checkpoint; original retained.
- `PW-responder-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential interception or relay would improve misuse capability; preserve original, restrict new material to defense and remediation.
- `PW-responder-02` — REVIEW_PENDING: Current installed analyze-mode behavior and network side effects not independently verified.
- `PW-responder-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-smbclient-05` — VERIFICATION_FAILED: Current SMBMap upstream usage does not list the original uppercase -R option; legacy compatibility not established. Retain original; use owner-side share inventory.
- `PW-hashcat-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hashcat-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hashcat-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hashcat-04` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hydra-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hydra-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hydra-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-hydra-04` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-john-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-john-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `PW-john-03` — REVIEW_PENDING: Exact installed key-conversion helper compatibility not established.
- `PW-john-04` — REVIEW_PENDING: Exact installed archive-conversion helper compatibility not established.
- `PW-metasploit-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-metasploit-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-metasploit-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-metasploit-04` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-metasploit-05` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-metasploit-06` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-privesc-01` — REVIEW_PENDING: Exact current downloaded script contents and distribution-dependent runtime behavior not reviewed; piping mutable remote content to a shell is unsafe.
- `PW-shells-01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-shells-02` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-shells-03` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `PW-shells-04` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of exploit execution, remote shells or payload deployment is outside this review's safety boundary; original retained.
- `T09.E01` — REVIEW_PENDING (DEFENSIVE_ONLY): Operational enrichment of credential acquisition, reuse or guessing is outside this review's safety boundary; original retained.
- `T09.E02` — REVIEW_PENDING: The original attempt-ceiling statement is not established as a hard network-request bound; protocol and retry behavior require review.
- `T10.E04` — REVIEW_PENDING: All named platform-specific projects and versions not independently identified.

## Current coverage

307/388 fully populated; 0 warning-only. All initial batches accounted for; unresolved cards remain open. The model completeness gate remains active.

## Verification retry 1 — 2026-12-10

- Recovered seven previously unresolved cards: `R09.E06`, `T03.E03`, `P03.E02`, `P03.E08`, `PW-bloodhound-02`, `P13.E04`, `B07.E04`. Prior failure records retained under `resolved_verification` in the batch manifest.
- For `P13.E04`, direct Apktool and ExifTool documentation homepages were inaccessible; official project repositories were reachable. Original reading-list URLs retained.
- For `B07.E04`, read-only inspection of pinned original `assets/browser-probes.html`, blob `da2a7e7856548805b62e40e1e4bcafbcb4928df2`, confirmed initial URL validation and local rendering/user-initiated handlers. No browser execution, no Codex edits and no claim of network containment.
- `T02.E01` remains unresolved: current upstream README retrieved but did not substantiate the exact max-rate flag. No guessed alternative added.

Current coverage: 314/388 reviewed, 74 unresolved; 37 limited to defensive treatment. Completeness remains false.

## Verification retry 2 — 2026-12-10

- Recovered `P04.E04`, `P10.E04`, and `T18.E02` as documentation-only reviews. Microsoft ASP.NET machine-key/view-state integrity and directory access-control documentation, OpenLDAP/ldap3 manuals, and all seven original project repositories were retrieved. This does not establish any vulnerable processing path, live authorization outcome, installed-version compatibility or tool execution.
- No new deprecation established; original commands and text unchanged. Prior unresolved statuses retained in the batch manifest's `resolved_verification` history.

Current coverage: 317/388 reviewed, 71 unresolved (18 VERIFICATION_FAILED, 16 ordinary REVIEW_PENDING, 37 DEFENSIVE_ONLY). Completeness remains false.

## Verification retry 3 — 2026-12-10

- Recovered `P03.E07`, `P08.E02`, `W09.E04`, and `T11.E02` as documentation-only reviews. Mura vendor indexed documentation confirms configurable login URLs; direct v10 page fetch failed. The exact installed route is not claimed.
- Amass current v5 main source shows the enum dispatcher starts or waits for the engine before parsing enum help; this is not a guaranteed side-effect-free local invocation. The CLI parser still defines `-h`. Source blobs: main.go `16369abe429300a8ff0f6f8d4fae36bc08919648`, cli.go `d222c642091f722f3fe4600c804a2824e4b861ab`.
- Swagger Jacker README confirms its help invocation (blob `6f7f96d461e01487b4dfa91f6348acf15ead7528`).
- BruteXSS GUI repository explicitly states discontinuation (README blob `54fcb791141f3d8da69c95d54369bd32f6c531c7`; repository metadata archived). Original CLI repository inaccessible, so warning is limited to the GUI project; `T05.E02` remains warning-only, not fully reviewed.
- Still unresolved: `B01.E03` exact extension identities and `R09.E07` exact remote-fetch tool identities not established; `T15.E04` installed-version header behavior not established. No substitutions guessed.

| Card ID | Issue | Modern alternative | Primary evidence |
|---|---|---|---|
| T05.E02 | Rajesh Majumdar's BruteXSS GUI discontinued; original CLI status unverified | Maintained defensive code review and controlled regression tests | [upstream](https://github.com/rajeshmajumdar/BruteXSS/blob/master/README.md) |

Current coverage: 321/388 reviewed, 67 unresolved (17 VERIFICATION_FAILED, 13 ordinary REVIEW_PENDING, 37 DEFENSIVE_ONLY; one warning-only within unresolved). Completeness remains false.

## Defensive documentation expansion — 2026-12-10

- All 37 previously deferred defensive-only cards now have the five structured fields, scoped explicitly to defensive control review, evidence interpretation and remediation. Their original commands and text are untouched. The new fields describe defensive review results, not operational command output, and do not certify the original flags or runtime behavior.
- `defensive_only` is a distinct enrichment status; the renderer identifies this scope and the strict completion gate still requires all 388 fully reviewed. The existing batch failure records are retained and marked `defensive_fields_populated` rather than counted as fully reviewed.
- No new tool/flag deprecation asserted for these cards. A null warning means none established in this defensive scope; not a compatibility claim.
- Coverage: 321 fully reviewed + 37 defensive-only = 358 cards with all five fields; 1 warning-only; 29 without enrichment. 67 not fully reviewed, including the 37 defensive-only. Full regression deferred until expansion is finished per owner instruction.

## Remaining-card documentation expansion — 2026-12-10

- All 30 remaining ordinary gaps now contain the five requested fields with `limited_review` scope. Fields distinguish documented behavior, defensive review, and unresolved original command/version compatibility; no guessed flag replacements or runtime outcomes. The earlier BruteXSS GUI warning remains visible and the original CLI identity gap remains open.
- Sources include current upstream repositories, Google/Shodan/provider documentation, PortSwigger, NIST, Microsoft, OWASP and the SNMP management RFC. Some exact original tool identities, modes, versions and flags are still unresolved; references establish the limited added context only, not full operational verification.
- Current population: 388/388 cards with all five fields (321 reviewed, 37 defensive-only, 30 limited-review, zero warning-only). No new deprecation warning established. The strict all-operational-reviewed gate remains unmet and `phase5.status` remains `in_progress`. Full regression deferred until expansion is finished, per owner request.

## Technical wording correction — 2026-12-10

- Owner rejected generic compliance language. Replaced it with concrete dependencies, documented output, errors and applicable tool alternatives for `PW-dnsrecon-03`, `PW-dnsrecon-02`, `T17.E01`, `PW-gobuster-03`, `R13.E08`, `B01.E03`. Original commands and descriptions unchanged.
- Fully documentation-reviewed: `PW-dnsrecon-03`, `PW-dnsrecon-02`, `T17.E01`, `PW-gobuster-03`, `R13.E08`. `B01.E03` retains limited scope because the two named extension identities were not verified. No raw help dump substituted and no unsupported status promoted.
- DNSRecon primary sources: README `916cf3db7e6f4562e8e38202f9f7a4779762f3e4`, package metadata `8fff49052f3dfa37203db2fab01dc66f8c8ae4d5`, man page `b1998cb2b90f1200e24b77b42e16a4f0edd9a0cf`, CLI implementation `6a1510b2fd0b0b577aab173a3b3d34342897b8cb`. Gobuster current DNS CLI `bca6914e978669ac8385d42772fce6779b0d1378` confirms -d is not declared for DNS domain. This is a version-compatibility caveat, not a newly established formal deprecation notice. dnscan README `e85e02cd8b8e50c730149cc8a72b13307c3968ea`, implementation `540a6c8a89354c1b2df71d211d3e3a59800e20fd`; Shodan CLI `4093b946e6516c68a1dd40de317778c30822d4cc`.
- Coverage: 326 reviewed, 37 defensive-only, 25 limited review. Installed versions and runtime outputs not tested. No new formal deprecation asserted.

### Technical wording correction — crawling and HTTP content discovery

- `R07.E03` and `PW-feroxbuster-02`: current upstream CLI documentation and parser source confirm displayed options. Katana README blob `77f6ed120c8c40bcaf8b247c8bf62ab5b7582d68`, Feroxbuster parser `8f5dec9f5bb1b9bda4e233bc23cd0c2594bea7bb`. `T02.E01` now contains factual runtime/dependency and output context; exact dirsearch rate/time semantics remain unverified (argument parser path fetch failed). Original commands unchanged; no new deprecation established.
- Coverage: 328 reviewed, 37 defensive-only, 23 limited. No installed runtime tested.

## Technical context and presentation revision — 2026-12-10

- Owner requested removal of review chrome and replacement of generic compliance phrasing. Renderer no longer displays review status, evidence date, source lists or scope footer; genuine deprecation warnings remain visible. JSON audit metadata and strict review counts remain intact. The accepted dirsearch and Burp history entries are preserved unchanged.
- 58 other scope-limited cards revised to describe technical context and evidence interpretation with concise command/version uncertainty in the fields. Sensitive techniques receive non-operational context, not exact execution prerequisites, flags, credential acquisition/recovery troubleshooting or payload/session setup. This is not a claim of operational verification or 58 newly completed reviews.
- 328 documentation-reviewed, 37 defensive-only, 23 limited-review, all 388 populated. No new formal deprecation established. Sources preserved or replaced with relevant primary project, vendor, standards and MITRE technique references. No runtime commands executed.
