# Cursor & Copilot Instructions — Team Rules

This repo folder is a ready-to-commit baseline for enforcing Clean Code quality gates, secret sanitization, and documentation discipline (tools/patterns + Mermaid).

## What is an ADR?
**ADR = Architecture Decision Record.** A short document that captures a **decision**, the **context** that led to it, the **status** (e.g., Proposed, Accepted, Superseded), the **consequences**, and **alternatives** considered. ADRs create an auditable history of why changes were made.

- We store ADRs under `docs/adr/` with sequential numbers: `0001-<slug>.md`.
- Keep ADRs brief: 1–2 pages max.
- Update status if superseded by a later ADR.

## Folder layout
```text
docs/
  adr/                 # Architecture Decision Records
  tools/               # Each new tool has a Markdown explainer + Mermaid
  patterns/            # Each new pattern has a Markdown explainer + Mermaid
  quality-gates.md     # Clean Code gates & CI hooks
  style-guide.md       # Code style & conventions
src/security/redact.ts # Example secret redaction utility

.github/workflows/quality-gates.yml  # CI guardrails
.husky/pre-commit                    # Pre-commit secret & lint gate
.lintstagedrc.json                   # Staged file rules
.secretlintrc.json                   # Secretlint config
.eslintrc.json                       # ESLint rules (TS)
vitest.config.ts                     # Vitest coverage gates
tsconfig.json                        # TypeScript baseline
package.json                         # Scripts & devDeps
```

## Quick start
```bash
npm ci
npm run prepare         # sets up husky
npm run lint
npm test -- --coverage
```

## Prime directives
- **Never leak secrets.** Sanitize examples and outputs.
- **Stay in context.** Use only current repo/docs/ADRs.
- **Document the design.** Every new tool/pattern => Markdown + Mermaid.

## Node defaults
- TypeScript + Vite
- Vitest (+ @testing-library for UI if applicable)
- ESLint + Prettier
