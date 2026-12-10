# Phase 5 — deprecation register (INCOMPLETE)

Reviewed 2026-12-10. This checkpoint is not an exhaustive catalog audit. Original commands and descriptions are unchanged.

| Card ID | Issue | Modern alternative | Primary evidence |
|---|---|---|---|
| PW-privesc-04 | WMIC is deprecated since Windows 10 21H1; Microsoft documents its removal from current Windows releases. Use supported PowerShell CIM/WMI management for legitimate administrative inventory. | PowerShell CIM/WMI management | [upstream](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wmic), [upstream](https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features/) |
| PW-privesc-03 | System.Net.WebClient is obsolete in .NET 6+ (SYSLIB0014); older .NET Framework compatibility differs. Microsoft recommends HttpClient for maintained .NET networking code. | HttpClient for maintained networking code | [upstream](https://learn.microsoft.com/en-us/dotnet/core/compatibility/networking/6.0/webrequest-deprecated) |
| PW-scp-06 | System.Net.WebClient is obsolete in .NET 6+ (SYSLIB0014); this is not a blanket removal from Windows PowerShell. HttpClient is Microsoft's supported .NET networking replacement. | HttpClient for maintained networking code | [upstream](https://learn.microsoft.com/en-us/dotnet/core/compatibility/networking/6.0/webrequest-deprecated) |

## Coverage

- 19/388 cards have all five fields and sources. 3 additional cards have a verified warning only; remaining entries are not represented as reviewed.
- `warning_flag: null` is used only on the reviewed rows where no deprecation was identified in the consulted documentation. It is not proof of all versions' compatibility.
- No command was executed; documentation review is separate from runtime validation. The register must be completed before release.

## Wave 1A — review checkpoint (2026-12-10)

- 35 additional cards reviewed; no new deprecation identified in this batch.
- `P12.E03`: VERIFICATION_FAILED; exact ripgrep behavior still requires review. Original retained.
- Technical clarification: `PW-find-02` uses current-user writability, not world-writability; `PW-find-04` uses filename-sensitive default xargs parsing. These are not deprecations; originals remain unchanged.
