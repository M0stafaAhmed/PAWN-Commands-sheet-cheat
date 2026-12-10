# Phase 6 — Methodology expansion and coverage report

Status: candidate for owner content review, not accepted. Owner approved UI/UX and rejected pilot content sufficiency. No merge authorized. This is a bounded authorized-assessment and defensive-validation library, not an operational exploitation or credential-acquisition methodology.

Baseline: f07ecdd8bcc660e546c1c2a7f14ff6cb8b62d2dd. Catalog blob: 1f2d6f4cd4ebac600f399d4785c3f3eb918109cd. Pinned Codex source repository/ref: M0stafaAhmed/Codex-Projects@54d10925901c5178587db828777393d3f2f88d83. Existing source files preserved; AD/cloud/host content is adapted from named Thinking procedures rather than claimed as a source-authored full offensive workflow. No new commands or payloads. Revised pilots use revision 2, intentionally resetting old checklist completion according to existing revision semantics; new playbooks use revision 1. Existing timeline, inspector, styles, starfield and storage logic remain unchanged; expanded route allowlist and coverage paragraphs use existing layout.

## Metrics

| Playbook | Phases | Steps | Card placements | Gap-bearing steps |
|---|---:|---:|---:|---:|
| external-recon | 6 | 18 | 33 | 4 |
| web-application | 6 | 18 | 33 | 1 |
| active-directory | 6 | 18 | 21 | 3 |
| cloud-infrastructure | 5 | 15 | 16 | 9 |
| api-testing | 5 | 15 | 28 | 1 |
| host-network | 5 | 15 | 15 | 5 |
| bug-bounty-web | 5 | 15 | 24 | 1 |

Every step contains rationale, evidence and an advancement criterion, with a catalog reference or explicit coverage disclosure. Manual tasks do not pretend to require a command. Gates remain advisory.

## Thinking methods retrieved from main

| SubDOM | Method | Blob | Contribution |
|---|---|---|---|
| SUB-011-01 | SEC-OFF-01 | 89ce7b5ee1286fdb92214a9d2f925d480a936563 | Scope, objective and evidence |
| SUB-011-03 | SEC-WEB-01 | 0e2b5a8ea3b8c6ec2f914bac5bb4eef59f2852a6 | Identity, data and state boundaries |
| SUB-011-10 | SEC-AD-01 | 19e07699424a3280f9d7545c7a225904bf5f848c | Directory trust and delegated policy |
| SUB-011-14 | SEC-CLOUD-01 | 52ab2e85bdabd546d9bcea0e44ee07468dcd3b3d | Cloud resource and identity boundaries |
| SUB-011-05 | SEC-OS-01 | adc3cc74089ad161462dd29651eae247e1e17369 | OS effective privilege and configuration |
| SUB-011-17 | SEC-PATH-01 | d72e87e08016f5796550ff41d3b6a24147df0bf8 | Process mapping, evidence dependencies |
| SUB-022-01 | EDU-INSTR-01 | 78dc58d3dd9ed2ce3c2486b057e8b2ff8492cfb6 | Rationale, observable evidence, advancement |
| SUB-009-03 | SW-ARCH-01 | bece824aacc731fb87245b2854059537da918212 | Preserve UI and state contracts |
| SUB-009-12 | SW-TEST-01 | 53b80a660718d3e0b2c1abdef3f93a60d6ac939a | Validation, negative controls |

## Coverage gaps

A gap means no dedicated matching card was identified for the named function, or an existing card covers only a related part. It does not mean the tool does not exist. No new commands were fabricated.

| Playbook | Step | Gap |
|---|---|---|
| external-recon | shodan-censys | Censys: no provider-specific card found; use approved exported observations. |
| external-recon | public-code | No dedicated safe secret-exposure review card identified. |
| external-recon | permutations | No dedicated subdomain-permutation card found. |
| external-recon | visual | No Aquatone/aquatainer or EyeWitness screenshot-specific card found. |
| web-application | rate | No dedicated rate-limit measurement card found; pacing note is supporting evidence. |
| active-directory | acl | No dedicated AD ACL configuration-review card identified; operational abuse is excluded. |
| active-directory | delegation | No dedicated safe Kerberos delegation policy-review card found. |
| active-directory | segmentation | No dedicated segmentation-policy review card found. |
| cloud-infrastructure | hierarchy | No Azure resource hierarchy inventory card. |
| cloud-infrastructure | identity | No Azure identity-specific card. |
| cloud-infrastructure | azure-iam | No Azure RBAC/PIM policy-review card. |
| cloud-infrastructure | gcp-iam | No dedicated GCP IAM policy-export analysis card. |
| cloud-infrastructure | azure-storage | No Azure Storage permission-review card. |
| cloud-infrastructure | network | No provider-specific firewall-policy inventory cards. |
| cloud-infrastructure | workload | No dedicated workload identity/container isolation policy-review card. |
| cloud-infrastructure | pipeline | No dedicated cloud CI/CD trust review card. |
| cloud-infrastructure | logging | No CloudTrail, Azure Monitor or Cloud Audit Logs review card. |
| api-testing | limits | No API quota or GraphQL complexity measurement card. |
| host-network | files | No dedicated safe Linux capabilities/ACL inventory card. |
| host-network | services | No safe dedicated systemd/cron privilege-configuration review card. |
| host-network | tasks | No safe dedicated Windows scheduled-task ACL/policy review card. |
| host-network | routes | No dedicated routing-table evidence review card. |
| host-network | pivot | No safe dedicated pivot-risk/segmentation review card. |
| bug-bounty-web | policy | No dedicated WAF policy-review card; bypass recipes are excluded. |

## Bounded topics and coverage notes

Credential harvesting, ticket acquisition/cracking, ACL abuse, lateral movement, operational pivoting, WAF evasion and exploit payload construction are not included as operational procedures. Existing cards remain unchanged. Passive analysis, supplied directory graph evidence, policy review and defensive validation are included. Content sufficiency remains the owner's decision.

- external-recon/public-code: Credential-search templates are not linked.
- external-recon/vhost: Vhost fuzzing cards exist; operational discovery instructions are not linked.
- active-directory/responder: Passive analysis only; card is limited review.
- active-directory/graph: BloodHound collector cards exist; supplied graph exports are reviewed instead of linking operational collection.
- active-directory/credential: Credential-harvesting cards exist; acquisition instructions are excluded.
- active-directory/kerberos: Kerberoasting/cracking cards exist; operational sequence is not linked.
- active-directory/segmentation: Operational lateral movement cards are not linked.
- host-network/pivot: Operational pivoting is excluded.

## Validation contract

Seven exact route IDs, minimum 15 steps per playbook, nontrivial body and advancement text, canonical/card identity mapping, negative missing-coverage case, unchanged reference HTML except existing shell navigation and no disabled phase links. Native browser acceptance and professional content review remain separate. Automatic branch preview build may run after push; no production promotion or manual deployment authorized.
