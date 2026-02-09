# Heimdall

**Terminal-native PR translator and risk sentinel** for git diffs.

Heimdall transforms git diffs into human-readable, actionable summaries with 4 key sections:

1. **What Changed (System-Level)** — High-level overview of modifications
2. **Why It Likely Changed (Intent)** — Inferred reasoning behind changes
3. **What to Review Carefully** — Attention guidance for code reviewers
4. **Risk & Security Notes** — Security concerns and risk indicators

---

## Features

- 🔍 **Read-only analysis** — Never modifies your code or git history
- 🎨 **Beautiful terminal UI** — Clean, boxed output with color-coded sections
- 🤖 **Copilot CLI ready** — Prepared for AI-enhanced analysis (coming soon)
- ⚡ **Fast and deterministic** — Keyword-based heuristics for instant results
- 🛡️ **Safety-first** — Built for secure, non-destructive code review

---

## Installation

```bash
# Clone and install
git clone <repo-url> heimdall-cli
cd heimdall-cli
npm install

# Link globally
npm run build
npm link
```

---

## Usage

### Quick Start

```bash
# Run summary in development mode
npm run dev -- summary

# After npm link, use globally
heimdall summary
```

### Commands

```bash
# Show help
heimdall --help

# 4-section summary (default)
heimdall summary

# Deep analysis
heimdall analyze

# Human-readable explanation
heimdall explain

# Security-focused risk assessment
heimdall risks

# Check environment (git, gh CLI)
heimdall doctor
```

### Options

All analysis commands support custom git references:

```bash
heimdall summary --base origin/develop --head feature/new-auth
```

---

## How It Works

1. **Git Diff Extraction** — Uses `simple-git` to fetch unified diffs
2. **Keyword Analysis** — Deterministic heuristics detect patterns (auth, secrets, db, config)
3. **Report Generation** — Formats findings into 4 sections with `chalk` + `boxen`
4. **Future Enhancement** — Copilot CLI integration will add AI-powered insights
