# Copilot Instructions for Heimdall

This document defines the **Patch Output Contract** and **safety rules** for maintaining and extending Heimdall.

---

## Patch Output Contract

When generating patches for Heimdall, always follow this structure:

### 1. Plan (3-6 bullets)

Clearly outline what will be changed and why:

```
Plan:
- Add X feature to module Y
- Update Z configuration for compatibility
- Refactor function A for better readability
```

### 2. Patch (Single Unified Diff)

Provide **one unified diff** in a fenced code block labeled `diff`:

````markdown
```diff
--- a/src/core/example.ts
+++ b/src/core/example.ts
@@ -10,3 +10,4 @@
 export function example() {
   console.log('original');
+  console.log('new line');
 }
```
````

**Important:**
- Use unified diff format (`--- a/... +++ b/...`)
- Include context lines for clarity
- One diff block per patch (combine all file changes)

### 3. Verify Commands (Copy-Pastable)

Provide shell commands to validate the patch:

```bash
# Verify commands:
npm run build
npm test
npm run dev -- summary
```

---

## Safety Rules

Heimdall is a **read-only analysis tool**. All development must adhere to these principles:

### Core Principles

1. **Read-Only Operations**
   - Heimdall must NEVER modify source code, git history, or project files
   - All git operations must be read-only (diff, log, show, status)
   - No write operations to the repository under analysis

2. **No Destructive Git Commands**
   - Never use: `git commit`, `git push`, `git rebase`, `git reset --hard`, `git clean`, etc.
   - Only read commands: `git diff`, `git log`, `git show`, `git branch -a`, etc.

3. **No External LLM APIs**
   - Do not integrate OpenAI, Anthropic, or other external AI APIs
   - Copilot CLI integration is allowed (local, user-controlled)
   - All analysis must be deterministic or use local Copilot CLI

4. **Safe Dependencies**
   - Only add dependencies that align with read-only analysis
   - Avoid dependencies that modify files or execute arbitrary code
   - Review all new dependencies for security implications
