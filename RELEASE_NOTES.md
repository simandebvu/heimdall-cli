# 🎉 Heimdall v0.1.0 - Initial Release

> **The All-Seeing Code Guardian That Actually Fixes Your Problems**

We're excited to announce the first release of **Heimdall**, an AI-powered code security tool that combines transparent risk analysis with GitHub Copilot CLI's agentic capabilities.

---

## 🌟 What is Heimdall?

Heimdall is a conversational code security assistant that doesn't just find problems—it **solves them**. Built for the **GitHub Copilot CLI Challenge 2026**, it showcases true agentic AI capabilities through multi-turn conversation, code generation, and repository-aware intelligence.

**Named after the Norse god who guards the Bifrost bridge**, Heimdall stands watch over your code changes, warning of danger before it reaches production—and helping you fix it.

---

## ✨ Key Features

### 🛡️ AI-Powered Security Fix Suggestions
```bash
heimdall risks --fix
```
- Detects security vulnerabilities using deterministic analysis
- Generates secure code fixes using Copilot CLI
- Explains **why** each fix improves security
- Shows **before/after** code examples
- No black-box AI—you see the evidence first

### ✍️ AI-Generated PR Descriptions
```bash
heimdall describe --ai --write
```
- Automatically writes professional markdown PR descriptions
- Includes: Summary, Changes, Testing steps, Notes
- Analyzes your git diff and creates context-aware content
- Saves to `PR_DESCRIPTION.md` for easy copy-paste
- Saves 10+ minutes per PR

### 💬 Interactive Q&A with Copilot CLI
```bash
heimdall review --interactive
```
- Multi-turn conversation about your code changes
- Ask questions, get answers with full repository context
- Copilot CLI maintains conversation state
- Keep asking until you understand and can fix issues
- True agentic behavior—not one-shot analysis

### 📊 Transparent Risk Analysis
```bash
heimdall summary
```
- Deterministic risk scoring (0-10 scale)
- Visual file heatmap showing riskiest files
- Evidence "receipts" showing exactly why something was flagged
- Confidence scoring so you know when to trust it
- No black-box magic—you see the reasoning

### 🎨 Professional Terminal UI
- ASCII art banner with gradient colors
- Dramatic bordered verdict box
- Animated spinners with elapsed time
- Gradient color transitions on risk scores
- Screenshot-worthy output for demos

---

## 🚀 Why This Matters

### The Problem
Most code review tools give you a report and leave. You get warnings like:
- ❌ "Potential SQL injection"
- ❌ "Password detected"
- ❌ "High risk change"

**But then what?** You're left to figure out the fix yourself.

### The Heimdall Solution
Complete workflow from detection → fix → documentation → ship:

1. **Detect** risks with transparent, deterministic analysis
2. **Generate** secure code fixes with AI
3. **Write** PR descriptions automatically
4. **Answer** your questions interactively

**This is the only tool that completes the full loop.**

---

## 📦 Installation

### Quick Install (Recommended)
```bash
# Install Heimdall
npm install -g heimdall-security-cli

# Install Copilot CLI (required for AI features)
npm install -g @github/copilot

# Verify installation
heimdall doctor
```

### System Requirements
- **Node.js:** 20.0.0 or higher
- **Git:** Any recent version
- **Copilot CLI:** For AI features (optional but recommended)
- **GitHub CLI:** For PR analysis (optional)

---

## 🎯 Quick Start

```bash
# In any git repository with uncommitted changes:

# 1. Analyze security risks
heimdall summary

# 2. Get AI-powered fix suggestions
heimdall risks --fix

# 3. Generate PR description
heimdall describe --ai --write

# 4. Ask questions about your changes
heimdall review --interactive

# 5. Analyze a GitHub PR
heimdall pr 123 --interactive
```

---

## 📚 Documentation

### Commands Reference

| Command | What It Does |
|---------|-------------|
| `summary` | Quick 4-section risk report |
| `risks --fix` | Security analysis + AI-generated fixes |
| `describe --ai` | AI-powered PR description generator |
| `review --interactive` | Conversational Q&A with Copilot CLI |
| `pr <number>` | Analyze GitHub PR by number |
| `explain --audience <type>` | Tailor output (junior/security/pm) |
| `doctor` | Check environment and dependencies |

### Flags

| Flag | Purpose | Commands |
|------|---------|----------|
| `--fix` | Generate AI fix suggestions | `risks` |
| `--ai` | Generate with Copilot CLI | `describe` |
| `--write` | Save to file | `describe` |
| `--interactive` | Start Q&A session | `review`, `pr` |
| `--audience <type>` | Tailor for audience | `explain` |

---

## 🏗️ Technical Architecture

### Deterministic → Agentic Hybrid

Heimdall's unique approach combines two philosophies:

**Phase 1: Deterministic Base**
- Keyword pattern matching
- File type risk scoring
- Change complexity analysis
- Evidence receipt generation
- Transparent, verifiable signals

**Phase 2: Agentic Layer**
- Copilot CLI integration
- Multi-turn conversation
- Code generation (fixes, tests, docs)
- Repository-aware responses
- Adaptive intelligence

**Why this matters:** Users trust deterministic tools (they show their work) but love AI capabilities (they're powerful). Combining both creates something more credible than pure AI.

### Tech Stack
- **Language:** TypeScript with strict mode
- **Testing:** 29 passing tests with Vitest
- **AI Integration:** GitHub Copilot CLI (2026 standalone)
- **Terminal UI:** Chalk, gradient-string, ora, boxen, figlet
- **Git Operations:** simple-git

---

## 🎯 What Makes Heimdall Unique

### Only Tool with Complete Workflow

| Feature | Traditional Static Analysis | AI-Only Tools | Heimdall |
|---------|----------------------------|---------------|----------|
| Risk Detection | ✅ | ⚠️ | ✅ |
| Shows Evidence | ⚠️ | ❌ | ✅ |
| Fix Suggestions | ❌ | ⚠️ | ✅ |
| Generates Code | ❌ | ⚠️ | ✅ |
| PR Descriptions | ❌ | ❌ | ✅ |
| Interactive Q&A | ❌ | ⚠️ | ✅ |
| Repository Context | ❌ | ⚠️ | ✅ |
| Transparent Scoring | ✅ | ❌ | ✅ |

### Deterministic + Agentic = Trust + Power

Most tools are either:
- **Deterministic but limited** (grep for "password", show warning)
- **AI-powered but opaque** (black box says "risky")

**Heimdall combines both:**
1. Deterministic signals first → Build trust with evidence
2. Agentic AI second → Provide power with code generation

---

## 🏆 Built for GitHub Copilot CLI Challenge 2026

Heimdall showcases **three core agentic capabilities**:

### 1. Multi-Turn Conversation
Maintains context across questions. Each response builds on previous context—true agentic behavior.

### 2. Code Generation
Not just analysis—actually generates secure code, PR descriptions, tests, and documentation on-demand.

### 3. Repository-Aware Intelligence
Understands your codebase patterns, conventions, and project structure. Provides context-specific insights.

---

## 📊 What's Included

### Core Features (v0.1.0)
- ✅ Deterministic risk analysis with 0-10 scoring
- ✅ Visual file heatmap
- ✅ Evidence receipts (transparency)
- ✅ AI-powered fix suggestions (`--fix` flag)
- ✅ AI-generated PR descriptions (`--ai` flag)
- ✅ Interactive Q&A mode with Copilot CLI
- ✅ GitHub PR integration
- ✅ Audience adaptation (junior/security/pm)
- ✅ Professional terminal UI with gradients
- ✅ 29 passing tests
- ✅ TypeScript with strict mode
- ✅ Comprehensive documentation

### Command-Line Tools
- ✅ 8 commands with intuitive flags
- ✅ Help text for all commands
- ✅ Environment health check (`doctor`)
- ✅ Graceful error handling

---

## 🐛 Known Issues & Limitations

### Current Limitations
- **Copilot CLI required for AI features:** Deterministic analysis works without it, but fix suggestions and PR descriptions require Copilot CLI installation
- **Response time:** AI operations take 20-30 seconds for complex queries (this is Copilot CLI processing time, not our tool)
- **Large diffs:** Truncates very large diffs (>8000 chars) for AI analysis to stay within token limits
- **English only:** Currently only supports English language output

### Future Enhancements (Not in v0.1.0)
- Multi-language support
- Custom rule configuration
- Plugin system for custom analyzers
- CI/CD integration helpers
- Persistent analysis history

---

## 🔧 Troubleshooting

### "Copilot CLI not found"
```bash
# Install Copilot CLI
npm install -g @github/copilot

# Verify installation
copilot --version

# Run doctor command
heimdall doctor
```

### "Permission denied" on npm install
```bash
# Use sudo (Linux/Mac)
sudo npm install -g heimdall-security-cli

# Or fix npm permissions
npm config set prefix ~/.npm-global
export PATH=~/.npm-global/bin:$PATH
```

### Tests/doctor checks failing
```bash
# Ensure you're in a git repository
git init

# Ensure git is configured
git config user.name "Your Name"
git config user.email "your@email.com"
```

---

## 🔗 Links & Resources

- **npm Package:** https://www.npmjs.com/package/heimdall-security-cli
- **GitHub Repository:** https://github.com/simandebvu/heimdall-cli
- **Documentation:** https://github.com/simandebvu/heimdall-cli#readme
- **Issues & Support:** https://github.com/simandebvu/heimdall-cli/issues
- **Demo Video:** [Coming soon - GitHub Copilot CLI Challenge submission]

---

## 🙏 Acknowledgments

Built for the **GitHub Copilot CLI Challenge 2026** by [Shingirayi Mandebvu](https://github.com/simandebvu).

**Thanks to:**
- GitHub for Copilot CLI and this amazing challenge
- The DEV community for inspiration
- GitCoach, Linux Compass, Git Cluster RAG for setting the bar high
- Every developer who's felt PR review anxiety

---

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 🚀 Get Started

```bash
npm install -g heimdall-security-cli
heimdall doctor
heimdall summary
```

**Welcome to the future of code security.** 🛡️
