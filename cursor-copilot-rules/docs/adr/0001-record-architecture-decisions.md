# 0001: Adopt ADRs, Clean Code Gates, and Docs Discipline
**Status:** Accepted  
**Date:** 2025-10-23

## Context
We need consistent, auditable architecture decisions, enforceable quality gates, and documentation for tools/patterns.

## Decision
- Use ADRs stored in `docs/adr/` numbered `0001-...`
- Enforce Clean Code gates via ESLint, Vitest coverage, jscpd, secret scanners
- Require Markdown + Mermaid for each new tool/pattern

## Consequences
- Pros: clarity, traceability, reproducibility
- Cons: small overhead to write ADRs and diagrams

## Alternatives
- Ad hoc docs: rejected (low traceability)
- Wiki-only: rejected (drifts from repo)
