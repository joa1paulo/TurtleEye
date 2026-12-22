# Contributing to TurtleEye

Thank you for your interest in contributing to **TurtleEye**! Contributions of all kinds — bug reports, false-positive refinements, new security checks, documentation improvements, and UI enhancements — are welcome.

## Getting Started

1. **Fork** the repository and clone your fork locally:

   ```bash
   git clone https://github.com/<your-username>/TurtleEye.git
   cd TurtleEye
   ```

2. **Install dependencies** (requires Node.js 20+):

   ```bash
   npm install
   ```

3. **Create a feature branch** from `main`:

   ```bash
   git checkout -b feat/your-feature-name
   ```

4. **Run the development server**:

   ```bash
   npm run dev
   ```

## Development Guidelines

- **Type Safety:** Keep TypeScript types clean and accurate in `src/types.ts` and `server.ts`.
- **Minimize False Positives:** When adding or adjusting regex patterns (PII, hardcoded secrets, or heuristics), validate them against realistic fixtures to avoid noisy reports.
- **Security First:** Never weaken the SSRF guard, IP range blocking, rate limiting, timeout limits, or PII masking logic in `server.ts`.
- **Ethical Testing:** Always test scanner changes against local/staging fixtures or domains you own and are authorized to inspect.
- **Editor Consistency:** Respect the `.editorconfig` settings (UTF-8, LF line endings, 2-space indentation).

## Before Opening a Pull Request

Run the verification checks locally:

```bash
npm run typecheck
npm run build
```

Make sure your commit messages follow a clear convention (e.g., [Conventional Commits](https://www.conventionalcommits.org/)):

- `feat: add detection for exposed source maps`
- `fix: reduce false positives on Brazilian phone regex`
- `docs: update API response schema in README`
- `chore: update dependencies`

## Reporting Security Issues

Please do not report security vulnerabilities in TurtleEye through public issues or pull requests. Follow the process in [SECURITY.md](./SECURITY.md).
