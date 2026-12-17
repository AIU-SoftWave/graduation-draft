# Security Policy

## Scope & Data Hygiene

This repository is **public** and hosts engineering specifications, architecture diagrams, and software for the **AI-Powered Industrial Safety & Surveillance System** (`AIU-SoftWave`).

Hard security & privacy rules enforced across all commits and PRs:
- **Zero secrets in Git:** Never commit `.env` files, RTSP camera credentials, API keys, cloud tokens, or `.pem`/`.key` files (enforced by GitHub Push Protection and Gitleaks CI).
- **Zero factory footage or PII in Git:** Raw videos, snapshots, datasets, and personal emails must never be committed to this repository.
- **No autonomous actuation:** The MVP platform is strictly alert/analytics-only and never controls physical locks, relays, PLCs, or machinery (`MVP-C03`).

## Reporting a Vulnerability or Accidental Secret Leak

If you discover a security vulnerability or an accidentally committed credential:
1. **Do NOT open a public GitHub Issue.**
2. Report it privately using GitHub's **Security Advisories → Report a vulnerability** tab on this repository.
3. If a credential or camera RTSP password was exposed, rotate/revoke it immediately before requesting history cleanup.

Repository maintainers will acknowledge reports promptly and coordinate remediation.
