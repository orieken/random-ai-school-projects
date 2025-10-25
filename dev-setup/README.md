# Dev Setup (macOS) — Homebrew + pyenv + Python 3.10

This repo bootstraps a macOS dev machine using **Homebrew**, installs **pyenv**, and then installs **Python 3.10** automatically.

## TL;DR

```bash
# from the repo root
make bootstrap
# or run directly
./scripts/bootstrap.sh
```

The script is **idempotent**—safe to run multiple times.

---

## Why a script *and* a Brewfile?

- A `Brewfile` can declare formulae like `pyenv`, but it **cannot** run custom post-install commands (e.g., `pyenv install 3.10.14`).  
- Therefore, we keep installation intent in `Brewfile` and use `scripts/bootstrap.sh` to handle shell init and `pyenv install` steps.

## What gets installed

- Homebrew (if missing)
- Core build deps for Python: `openssl@3`, `readline`, `xz`, `zlib`
- `pyenv`
- Python **3.10.14** via pyenv (change in `.python-version` or `PYTHON_VERSION` env var)
- Optional handy tools: `git`, `jq`

## Make targets

```bash
make bootstrap   # Full setup: brew, pyenv init, Python install
make brew        # Only run Brew bundle
make python      # Only ensure Python 3.10 via pyenv
make doctor      # Print versions and sanity checks
```

## Customizing Python version

- Edit **.python-version** in the repo to your desired minor/patch (e.g., `3.10.13`).
- Or override at runtime: `PYTHON_VERSION=3.10.13 make python`.

## Notes

- The script updates your default shell rc file (`~/.zshrc` or `~/.bashrc`) to initialize pyenv if not already present.
- If Xcode Command Line Tools are missing, Homebrew will prompt to install them.
- After install, open a **new shell** (or `exec $SHELL -l`) so your environment picks up `pyenv`.

