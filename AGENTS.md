# AI Coding Instructions

This file defines coding standards and rules for AI coding assistants.
Karpathy manages the section below. Manual edits outside the markers are preserved.

<!-- KARPATHY START -->
> [!IMPORTANT]
> **Rule Precedence:** If instructions conflict, prioritize them in the following order:
> 1. Explicit user instruction for the current task (highest precedence)
> 2. Project-specific instructions
> 3. Stack-specific rules
> 4. Universal rules (lowest precedence)

## Project-Specific Instructions

# Project-Specific Instructions

- Define your project-specific instructions, guidelines, and exceptions here.
- These rules have the highest priority and will override or extend stack and universal rules.

## Stack-Specific Rules

# Node.js Standards

- **Asynchronous Code**: Prefer `async/await` over raw promises or callbacks. Always handle rejections.
- **Error Handling**: Use global error handling middlewares for Express/Koa. Avoid crashing the process; log errors with appropriate context.
- **Environment Configuration**: Validate environment variables at startup. Never hardcode secrets.
- **Module System**: Use ES Modules (`import`/`export`) for new projects, or match existing CommonJS (`require`) structure.

# TypeScript Standards

- **Strict Types**: Always compile with strict mode enabled. Avoid using `any` unless absolutely necessary (document why).
- **Explicit Types**: Declare return types for public functions, components, and API endpoints to ensure API boundaries are clear.
- **Interfaces vs Types**: Use `interface` for public API definitions and object structures that may be extended. Use `type` for union types, aliases, and utility types.
- **Null Safety**: Use optional chaining (`?.`) and nullish coalescing (`??`) instead of force-casting or unsafe checks.

## Universal Rules

# Universal Coding Standards

- **Simplicity First**: Write the simplest code that solves the problem. Avoid premature optimization, unused abstractions, or speculative features.
- **Readability**: Write code that is easy to read and reason about. Use clear, self-describing variable and function names.
- **Git Hygiene**: Commit messages should be clear, descriptive, and follow conventional commit guidelines. Never push code without proper local checks.
- **Surgical Changes**: Make precise edits. Do not modify adjacent files, formatting, or comments unless requested or directly affected.
- **Error Handling**: Implement defensive coding. Validate inputs early, handle edge cases gracefully, and write clean error logs.
- **Documentation**: Keep comments and docstrings up to date with code changes. Write explanations for complex, non-obvious logic.
<!-- KARPATHY END -->
