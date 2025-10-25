# Quality Gates — Clean Code, TDD/BDD

## Targets (hard fails in CI)
- **Cyclomatic complexity:** `< 7` per function/method
- **Max function length:** `≤ 30` LOC (excluding blanks/comments)
- **Params per function:** `≤ 4` (prefer value objects)
- **Duplication:** `< 5%` per module/package
- **Coverage:** `≥ 85%` lines & branches
- **Lint:** `0` errors, `0` new warnings

## Secret & text sanitization
- Use fake placeholders like `TEST_API_KEY_123456`.
- Deny patterns (minimum set):
  ```
  (?i)(api[_-]?key|secret|token|password|passwd|pwd|auth|authorization)[^a-z0-9]*
  AKIA[0-9A-Z]{16}
  (?i)ghp_[0-9A-Za-z]{36,}
  (?i)eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9._-]{10,}\.[A-Za-z0-9._-]{10,}
  (?i)-----BEGIN (?:RSA|DSA|EC) PRIVATE KEY-----[\s\S]*?END .*? KEY-----
  ```

## PR checklist
- [ ] Passes Quality Gates (complexity/length/params/dup/coverage/lint)
- [ ] No secrets added/modified
- [ ] New tool/pattern has Markdown explainer + Mermaid diagram
- [ ] Tests updated (unit + affected contracts)
