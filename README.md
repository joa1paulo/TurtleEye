<div align="center">

# TurtleEye

**Front-End Security & Brazilian LGPD Compliance Inspector for Public Websites**

[![CI](https://github.com/joa1paulo/TurtleEye/actions/workflows/ci.yml/badge.svg)](https://github.com/joa1paulo/TurtleEye/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)](https://react.dev/)

**English** · [Português (BR)](./README.pt-BR.md)

</div>

---

**TurtleEye** is a web application built with React, TypeScript, and Express that inspects public websites for front-end security exposures and **Brazilian LGPD** (Lei Geral de Proteção de Dados) compliance risks. Given a public URL, it analyzes the main HTML, linked JavaScript bundles, sensitive paths, and HTTP headers to generate a 0–100 security score along with actionable remediation guidance.

> [!IMPORTANT]
> TurtleEye is a security diagnostics and educational tool. It does not replace a professional security audit, authorized penetration testing, or legal LGPD counsel. Only scan domains you own or have explicit permission to test.

## Features

| Module | What It Inspects |
| --- | --- |
| **PII & LGPD** | Detects Brazilian CPFs (with check-digit validation), Brazilian phone numbers (with valid DDD checks), and personal email addresses in HTML and JS bundles, filtering institutional support contacts (`sac@`, `dpo@`, `0800`, etc.) and masking values before display. |
| **Hardcoded Secrets** | Flags exposed credentials in public code, including Google Maps/Cloud API keys, Stripe secret keys, AWS Access Key IDs, and Firebase configs exposing `apiKey`. |
| **Content Leak** | Probes high-risk public paths that may expose configuration, source code, or backups (`.env`, `.git/config`, `backup.sql`, `wp-config.php`, `robots.txt`, `sitemap.xml`, and more). |
| **Advanced Audit** | Checks for `.git` exposure, Supabase/Firebase/Hasura/PostgREST references without clear authentication, unsafe `innerHTML` usage, unauthenticated `fetch()` API calls, client-only validation heuristics, CSP, SRI, `iframe sandbox`, and HTTP security headers (HSTS, COOP/COEP, etc.). |

## Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend<br/>(Report UI & 0-100 Score)"] -->|POST /api/scan| API["Express Server<br/>(Rate Limit + SSRF Guard)"]
    API -->|DNS Validation + HTTP/HTTPS| Target["Target Public Website<br/>(HTML + up to 5 JS + Paths)"]
    Target --> Analyzer["Inspection Engine<br/>(PII, Secrets, Leaks, Audit)"]
    Analyzer -->|Masked Findings + Guidance| UI
```

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React
- **Backend:** Node.js 20+, Express 4, Cheerio, `tsx` / `esbuild`

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) **20 or higher**
- `npm`
- Internet access to fetch public target URLs (and authorization from the domain owner)

### Installation

```bash
git clone https://github.com/joa1paulo/TurtleEye.git
cd TurtleEye
npm install
```

Configure environment variables (optional):

```bash
cp .env.example .env
```

```dotenv
PORT=3000
NODE_ENV=development
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. The UI also includes a **Demo Mode** powered by sample scan data so you can explore the report without running an external scan.

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Express server with Vite HMR in development mode |
| `npm run build` | Builds the Vite frontend and bundles the server to `dist/server.cjs` |
| `npm start` | Runs the production server from `dist/server.cjs` |
| `npm run preview` | Previews the static Vite production build |
| `npm run typecheck` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Alias for `tsc --noEmit` |
| `npm run clean` | Removes the `dist/` directory (cross-platform) |

## API Reference

### `POST /api/scan`

Runs a security and LGPD compliance scan against a public URL.

#### Request Body

```json
{
  "url": "https://example.com"
}
```

#### Response (`200 OK`)

```json
{
  "status": "success",
  "targetUrl": "https://example.com/",
  "scannedAt": "2026-10-08T12:00:00.000Z",
  "durationMs": 1234,
  "score": 75,
  "summary": {
    "criticalCount": 0,
    "warningCount": 2,
    "secureCount": 11
  },
  "piiLeaks": {
    "totalCount": 0,
    "items": [],
    "summaryByType": {
      "cpf": 0,
      "phone": 0,
      "email": 0
    }
  },
  "secretsLeaks": {
    "totalCount": 0,
    "items": []
  },
  "contentLeaks": {
    "totalTested": 13,
    "accessibleCount": 0,
    "items": []
  },
  "advancedAudit": {},
  "meta": {
    "pageTitle": "Example Domain",
    "jsFilesAnalyzed": 2,
    "contentLengthBytes": 4567
  }
}
```

#### Error Responses

| Status | Reason |
| --- | --- |
| `400` | Missing, invalid, unreachable URL, or blocked by SSRF protection |
| `429` | Per-IP rate limit exceeded (20 requests per 15-minute window) |
| `500` | Internal error while processing the scan |

## Server-Side Security Safeguards

- **SSRF Guard:** Rejects non-HTTP/HTTPS protocols, `localhost`, internal suffixes (`.local`, `.internal`, `.lan`, `.home.arpa`), numeric/hex IP encodings, and private/reserved IPv4 & IPv6 ranges resolved via DNS.
- **Rate Limiting:** Limits scans to 20 requests per IP per 15-minute window.
- **HTTP Hardening:** Disables `X-Powered-By`, enforces a `10kb` JSON body limit, and sets `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, and `Referrer-Policy`.
- **Precision & Privacy:** Validates CPF check digits and Brazilian DDDs, filters institutional support contacts (SAC/DPO), and masks detected PII/secrets before returning results.

## Project Structure

```text
TurtleEye/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Bug report & feature request forms
│   ├── workflows/ci.yml       # CI pipeline (typecheck + build)
│   └── pull_request_template.md
├── src/
│   ├── components/            # React UI and report components
│   ├── data/sampleScan.ts     # Demo mode sample report
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts               # Shared scan result TypeScript interfaces
├── server.ts                  # Express API, SSRF guard, and scan engine
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

## Limitations & Ethical Use

- Inspection is limited to the primary HTML document, up to 5 linked external scripts, and a curated list of high-risk paths.
- Heuristics for RLS, authentication, and client-side validation may produce false positives or false negatives.
- Use TurtleEye strictly on **your own applications, staging/lab environments, or domains with explicit authorization**.

## Contributing & Security

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.
- To report a security vulnerability in TurtleEye itself, please follow [SECURITY.md](./SECURITY.md).

## License

Released under the [MIT License](./LICENSE).
