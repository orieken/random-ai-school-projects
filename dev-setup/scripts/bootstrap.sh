#!/usr/bin/env bash
set -euo pipefail

REPOROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BREWFILE="${REPOROOT}/Brewfile"
PYTHON_VERSION_DEFAULT="$(cat "${REPOROOT}/.python-version" 2>/dev/null || echo 3.10.14)"
PYTHON_VERSION="${PYTHON_VERSION:-$PYTHON_VERSION_DEFAULT}"

# Detect user's shell profile
detect_shell_rc() {
  if [[ -n "${ZSH_VERSION:-}" ]]; then
    echo "${HOME}/.zshrc"
  elif [[ -n "${BASH_VERSION:-}" ]]; then
    # macOS often uses ~/.bash_profile
    if [[ -f "${HOME}/.bash_profile" ]]; then
      echo "${HOME}/.bash_profile"
    else
      echo "${HOME}/.bashrc"
    fi
  else
    # Fallback to zsh if unsure (macOS default)
    echo "${HOME}/.zshrc"
  fi
}

ensure_homebrew() {
  if ! command -v brew >/dev/null 2>&1; then
    echo "Homebrew not found. Installing..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    # Add brew to PATH for Apple Silicon or Intel
    if [[ -d "/opt/homebrew/bin" ]]; then
      eval "$(/opt/homebrew/bin/brew shellenv)"
      shell_rc="$(detect_shell_rc)"
      if ! grep -q 'brew shellenv' "$shell_rc" 2>/dev/null; then
        echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> "$shell_rc"
      fi
    elif [[ -d "/usr/local/bin" ]]; then
      eval "$(/usr/local/bin/brew shellenv)"
      shell_rc="$(detect_shell_rc)"
      if ! grep -q 'brew shellenv' "$shell_rc" 2>/dev/null; then
        echo 'eval "$(/usr/local/bin/brew shellenv)"' >> "$shell_rc"
      fi
    fi
  else
    echo "Homebrew already installed."
  fi
}

brew_bundle() {
  echo "Installing packages from Brewfile..."
  brew update
  brew bundle --file="$BREWFILE"
}

ensure_pyenv_init() {
  if ! command -v pyenv >/dev/null 2>&1; then
    echo "pyenv not yet on PATH (will be after new shell). Attempting shell init..."
  fi

  local shell_rc
  shell_rc="$(detect_shell_rc)"

  # Only add once
  if ! grep -q '## pyenv init' "$shell_rc" 2>/dev/null; then
    {
      echo ''
      echo '## pyenv init'
      echo 'export PYENV_ROOT="$HOME/.pyenv"'
      echo 'command -v pyenv >/dev/null || export PATH="$PYENV_ROOT/bin:$PATH"'
      echo 'eval "$(pyenv init -)"'
    } >> "$shell_rc"
    echo "Appended pyenv init to ${shell_rc}. Open a new shell after this script."
  fi

  # Eager-load for current session
  export PYENV_ROOT="${PYENV_ROOT:-$HOME/.pyenv}"
  command -v pyenv >/dev/null || export PATH="$PYENV_ROOT/bin:$PATH"
  if command -v pyenv >/dev/null 2>&1; then
    eval "$(pyenv init -)"
  fi
}

ensure_python() {
  if ! command -v pyenv >/dev/null 2>&1; then
    echo "ERROR: pyenv not on PATH in current session. Open a new shell then run: make python"
    exit 1
  fi

  if pyenv versions --bare | grep -qx "${PYTHON_VERSION}"; then
    echo "Python ${PYTHON_VERSION} already installed under pyenv."
  else
    echo "Installing Python ${PYTHON_VERSION} via pyenv..."
    # Common build flags for macOS to help pyenv locate headers/libs
    export LDFLAGS="-L$(brew --prefix openssl@3)/lib -L$(brew --prefix zlib)/lib -L$(brew --prefix readline)/lib"
    export CPPFLAGS="-I$(brew --prefix openssl@3)/include -I$(brew --prefix zlib)/include -I$(brew --prefix readline)/include"
    export PKG_CONFIG_PATH="$(brew --prefix openssl@3)/lib/pkgconfig:$(brew --prefix zlib)/lib/pkgconfig:$(brew --prefix readline)/lib/pkgconfig"
    pyenv install -s "${PYTHON_VERSION}"
  fi

  # Set local version to repo, global is optional (commented)
  (cd "$REPOROOT" && pyenv local "${PYTHON_VERSION}")
  # pyenv global "${PYTHON_VERSION}"

  echo "Python $(python -V) is ready."
  echo "pip location: $(python -c 'import sys,sysconfig; print(sys.executable)')"
}

main() {
  ensure_homebrew
  brew_bundle
  ensure_pyenv_init
  ensure_python
  echo "Done. Restart your terminal or run 'exec $SHELL -l' to refresh your environment."
}

main "$@"
