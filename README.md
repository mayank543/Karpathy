# Karpathy

**Karpathy** is a personal coding-standards and AI-agent instruction manager. It allows you to define your preferred engineering standards once globally and apply them consistently across all your projects and AI coding tools (such as Claude Code, GitHub Copilot, Gemini/Antigravity, and other agents).

Karpathy does not create a new instruction convention of its own. Instead, it generates and manages the native files these platforms already understand, preserving any manual modifications outside the generated sections.

---

## How It Works

Karpathy builds instructions using three layers of rules:

1. **Universal Rules** (`~/.karpathy/rules/universal.md`): General engineering philosophy and practices applied to all projects.
2. **Stack Rules** (`~/.karpathy/rules/stacks/`): Coding standards specific to technologies (e.g. React, Next.js, Node.js, TypeScript, Python, etc.) included only if relevant.
3. **Project Instructions** (`.karpathy/instructions.md`): Local constraints, requirements, and exceptions that have the highest priority.

### Rule Precedence

AI agents are instructed to follow this precedence hierarchy when resolving conflicts:
```
Current explicit user instruction > Project-Specific Instructions > Stack Rules > Universal Rules
```

---

## Installation & Usage

To use Karpathy, you can link/install it globally or run it directly using `npx`.

### Global Installation

To install globally:
```bash
npm install -g .
```

To run:
```bash
karpathy <command>
```

### Local / npx Execution

```bash
npx karpathy <command>
```

---

## CLI Reference

### `karpathy init`
Initializes Karpathy in the current repository:
- Scans files (`package.json`, `tsconfig.json`, `requirements.txt`, etc.) to automatically detect the project stack.
- Interactively prompts you to select or confirm enabled stacks and target AI platforms.
- Creates the local configuration (`.karpathy/config.json`) and project instruction template (`.karpathy/instructions.md`).
- Generates the native instruction files for selected platforms.

### `karpathy status`
Prints the current status of the project:
- Active technology stacks.
- Enabled target AI platforms.
- Existence and status of target instruction files.

### `karpathy update`
Recompiles the rules and updates all target instruction files. 
- If a target file contains `<!-- KARPATHY START -->` and `<!-- KARPATHY END -->` markers, only the section between them is updated.
- If the file exists but does not contain markers, the generated section is appended to the bottom.
- Manual content outside of the markers is always preserved.

### `karpathy add <stack>`
Enables a technology stack (e.g. `python`, `express`, `nextjs`) for the project and updates instruction files. If the stack does not exist in the global directory, a placeholder template is initialized.

### `karpathy remove <stack>`
Removes a technology stack from the project config and updates instruction files.

---

## Supported AI Platforms & Adapters

Karpathy leverages a platform-adapter architecture. Currently supported adapters:

- **AGENTS.md** (AGENTS standard)
- **CLAUDE.md** (Claude Code)
- **.github/copilot-instructions.md** (GitHub Copilot)
- **GEMINI.md** (Gemini / Antigravity)

---

## Configuration Directories

- **Global Configuration (`~/.karpathy/`)**: Contains reusable `rules/universal.md` and `rules/stacks/<stack_name>.md`. Update these rules to define your global style preferences.
- **Project Configuration (`.karpathy/`)**: Contains `config.json` (enabled stacks & platforms) and `instructions.md` (project-specific overrides).
