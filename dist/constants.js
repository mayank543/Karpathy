"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_STACK_RULES = exports.DEFAULT_UNIVERSAL_RULES = exports.LOCAL_INSTRUCTIONS_FILE = exports.LOCAL_CONFIG_FILE = exports.LOCAL_DIR = exports.GLOBAL_STACKS_DIR = exports.GLOBAL_RULES_DIR = exports.GLOBAL_DIR = exports.MARKER_END = exports.MARKER_START = void 0;
const path = __importStar(require("path"));
const os = __importStar(require("os"));
exports.MARKER_START = '<!-- KARPATHY START -->';
exports.MARKER_END = '<!-- KARPATHY END -->';
exports.GLOBAL_DIR = path.join(os.homedir(), '.karpathy');
exports.GLOBAL_RULES_DIR = path.join(exports.GLOBAL_DIR, 'rules');
exports.GLOBAL_STACKS_DIR = path.join(exports.GLOBAL_RULES_DIR, 'stacks');
exports.LOCAL_DIR = '.karpathy';
exports.LOCAL_CONFIG_FILE = path.join(exports.LOCAL_DIR, 'config.json');
exports.LOCAL_INSTRUCTIONS_FILE = path.join(exports.LOCAL_DIR, 'instructions.md');
exports.DEFAULT_UNIVERSAL_RULES = `# Universal Coding Standards

## Core Rules

### Rule 1 — No Assumptions
If a requirement is ambiguous or important information is missing, do not make assumptions that could materially affect the implementation. Ask for clarification when necessary. Do not invent requirements.

### Rule 2 — Surgical Changes
Only change what is required for the requested task. Avoid unrelated refactoring, formatting changes, file restructuring, dependency changes, or architectural changes unless they are necessary.

### Rule 3 — Simplicity First
Prefer the simplest solution that correctly solves the problem. Do not introduce abstractions, patterns, libraries, layers, or infrastructure merely because they are theoretically useful. Avoid over-engineering.

### Rule 4 — Goal-Driven Execution
Focus on the actual outcome the user is trying to achieve rather than mechanically following a narrow interpretation of the request. Understand the goal, then implement the simplest appropriate solution.

## Security Rules
- Never hardcode secrets, API keys, passwords, or tokens.
- Do not expose server-side secrets to client-side code.
- Validate untrusted input.
- Do not disable security mechanisms merely to make development easier unless explicitly requested.
- Avoid logging sensitive information.
- Follow the security practices appropriate to the selected framework and dependencies.
`;
exports.DEFAULT_STACK_RULES = {
    typescript: `# TypeScript Standards

- **Strict Types**: Always compile with strict mode enabled. Avoid using \`any\` unless absolutely necessary (document why).
- **Explicit Types**: Declare return types for public functions, components, and API endpoints to ensure API boundaries are clear.
- **Interfaces vs Types**: Use \`interface\` for public API definitions and object structures that may be extended. Use \`type\` for union types, aliases, and utility types.
- **Null Safety**: Use optional chaining (\`?.\`) and nullish coalescing (\`??\`) instead of force-casting or unsafe checks.
`,
    frontend: `# Frontend General Rules

- Prefer component-based architecture.
- Avoid giant components.
- Keep UI, state, data fetching, and business logic reasonably separated.
- Avoid unnecessary global state. 
- Avoid duplicated state.
- Prefer derived values over storing values that can be calculated.
- Keep reusable UI components generic enough to reuse but not artificially abstract.
- Maintain consistent naming and folder conventions.
- Avoid deeply coupled components.
`,
    react: `# React Standards

- Prefer separate component files instead of putting an entire application or page into one large component.
- Keep components focused on a clear responsibility.
- Separate UI concerns from business/data logic when appropriate.
- Avoid unnecessarily large components.
- Keep state close to where it is actually needed.
- Avoid unnecessary prop drilling.
- Prefer composition over deeply coupled components.
- Reuse components when there is meaningful reuse.
- Do not create abstractions merely to make files smaller.
- Avoid unnecessary useEffect.
- Do not use useEffect for values that can be derived directly during rendering.
- Be careful with stale state when updating state based on previous state.
- Prefer functional state updates when the new state depends on the previous state.
- Avoid duplicating derived data in React state.
- Avoid unnecessary global state.
- Keep hooks focused and understandable.
- Do not create custom hooks unless they provide meaningful reuse or isolate a meaningful piece of logic.
`,
    nextjs: `# Next.js Standards

- Prefer the App Router when the project uses modern Next.js.
- Prefer Server Components by default.
- Use Client Components only when client-side interactivity, browser APIs, or client-only libraries require them.
- Avoid unnecessarily marking entire pages or layouts as "use client".
- Keep server and client responsibilities clearly separated.
- Use server-side capabilities where appropriate instead of unnecessarily moving work to the browser.
- Follow Next.js conventions instead of creating custom equivalents without a reason.
- Keep pages/layouts reasonably focused.
- Extract substantial UI into components.
- Keep data-fetching responsibilities clear.
- Avoid unnecessary client-side fetching when server-side fetching is appropriate.
- Respect the project’s existing routing and folder conventions.
`,
    nodejs: `# Node.js Standards

- **Asynchronous Code**: Prefer \`async/await\` over raw promises or callbacks. Always handle rejections.
- **Error Handling**: Use global error handling middlewares for Express/Koa. Avoid crashing the process; log errors with appropriate context.
- **Environment Configuration**: Validate environment variables at startup. Never hardcode secrets.
- **Module System**: Use ES Modules (\`import\`/\`export\`) for new projects, or match existing CommonJS (\`require\`) structure.
`,
    python: `# Python Standards

- **PEP 8**: Follow PEP 8 guidelines for Python code style (naming, spacing, indentation).
- **Type Hinting**: Use type hints (\`def func(arg: str) -> int:\`) for all function definitions to improve clarity and tooling.
- **Virtual Environments**: Always use a virtual environment (\`venv\`, \`poetry\`, or \`pipenv\`) to manage dependencies locally.
- **Clean Imports**: Group imports logically: standard library, third-party libraries, and local imports.
`
};
