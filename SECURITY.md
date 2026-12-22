# Security Policy

## Supported Versions

Security fixes are applied to the latest state of the `main` branch.

| Version | Supported |
| ------- | --------- |
| `main`  | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability in **TurtleEye** (such as an SSRF bypass, XSS in the report UI, denial-of-service vector, or sensitive data exposure), please **do not** open a public GitHub issue.

Instead, report it privately using one of the following options:

1. **GitHub Security Advisories (preferred):** Open a private vulnerability report via the **Security** tab of this repository (`https://github.com/joa1paulo/TurtleEye/security/advisories/new`).
2. **Direct contact:** Reach out to the maintainer with a clear description of the issue, steps to reproduce, and potential impact.

Please include:

- A clear summary of the vulnerability and affected component (`server.ts`, frontend, dependencies, etc.).
- Reproduction steps or a minimal proof of concept.
- Potential impact and any suggested remediation, if known.

You can expect an acknowledgment within **72 hours** and status updates until the issue is resolved.

## Responsible & Ethical Use

TurtleEye is designed strictly for **authorized security diagnostics and educational use**:

- Only scan domains, applications, and environments that you own or have explicit written authorization to test.
- Do not use TurtleEye to scan third-party websites without permission or to harvest personal data (PII) or exposed credentials.
- Any personal data detected by the scanner is masked in the UI; do not store or redistribute raw third-party findings.
