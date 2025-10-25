// src/security/redact.ts
// Simple redaction helper. Extend patterns as needed.
export function redact(input: string): string {
  const patterns = [
    /AKIA[0-9A-Z]{16}/g,
    /(ghp|github_pat)_[0-9A-Za-z_-]{20,}/gi,
    /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9._-]{10,}\.[A-Za-z0-9._-]{10,}/g,
    /-----BEGIN (?:RSA|DSA|EC) PRIVATE KEY-----[\s\S]*?END .*? KEY-----/g,
  ];
  return patterns.reduce((s, p) => s.replace(p, "‹REDACTED›"), input);
}
