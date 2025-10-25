#!/usr/bin/env bash
set -euo pipefail

echo "Shell: $SHELL"
echo "Homebrew: $(command -v brew || echo 'not found')"
echo "Brew prefix: $(brew --prefix 2>/dev/null || echo 'n/a')"
echo "pyenv: $(command -v pyenv || echo 'not found')"

if command -v pyenv >/dev/null 2>&1; then
  echo "pyenv root: $(pyenv root)"
  echo "pyenv versions:"
  pyenv versions || true
fi

if command -v python >/dev/null 2>&1; then
  echo "python: $(python -V)"
  echo "python path: $(python -c 'import sys; print(sys.executable)')"
fi
