import * as fs from 'fs';
import * as path from 'path';
import {
  GLOBAL_DIR,
  GLOBAL_RULES_DIR,
  GLOBAL_STACKS_DIR,
  LOCAL_DIR,
  LOCAL_CONFIG_FILE,
  LOCAL_INSTRUCTIONS_FILE,
  DEFAULT_UNIVERSAL_RULES,
  DEFAULT_STACK_RULES
} from './constants';

export interface ProjectConfig {
  stacks: string[];
  platforms: string[];
}

/**
 * Initializes the global ~/.karpathy directory with default configurations and templates.
 */
export function initGlobalConfig(): void {
  if (!fs.existsSync(GLOBAL_DIR)) {
    fs.mkdirSync(GLOBAL_DIR, { recursive: true });
  }
  if (!fs.existsSync(GLOBAL_RULES_DIR)) {
    fs.mkdirSync(GLOBAL_RULES_DIR, { recursive: true });
  }
  if (!fs.existsSync(GLOBAL_STACKS_DIR)) {
    fs.mkdirSync(GLOBAL_STACKS_DIR, { recursive: true });
  }

  // Write default universal rules if they don't exist
  const universalPath = path.join(GLOBAL_RULES_DIR, 'universal.md');
  if (!fs.existsSync(universalPath)) {
    fs.writeFileSync(universalPath, DEFAULT_UNIVERSAL_RULES, 'utf-8');
  }

  // Write default stack rules if they don't exist
  for (const [stack, content] of Object.entries(DEFAULT_STACK_RULES)) {
    const stackPath = path.join(GLOBAL_STACKS_DIR, `${stack}.md`);
    if (!fs.existsSync(stackPath)) {
      fs.writeFileSync(stackPath, content, 'utf-8');
    }
  }
}

/**
 * Checks if the project is initialized with Karpathy configuration.
 */
export function isProjectInitialized(): boolean {
  return fs.existsSync(LOCAL_CONFIG_FILE);
}

/**
 * Initializes the project-local .karpathy directory and config files.
 */
export function initProjectConfig(stacks: string[], platforms: string[]): void {
  if (!fs.existsSync(LOCAL_DIR)) {
    fs.mkdirSync(LOCAL_DIR, { recursive: true });
  }

  const initialConfig: ProjectConfig = {
    stacks: Array.from(new Set(stacks)),
    platforms: Array.from(new Set(platforms))
  };

  fs.writeFileSync(
    LOCAL_CONFIG_FILE,
    JSON.stringify(initialConfig, null, 2),
    'utf-8'
  );

  if (!fs.existsSync(LOCAL_INSTRUCTIONS_FILE)) {
    const defaultInstructions = `# Project-Specific Instructions

- Define your project-specific instructions, guidelines, and exceptions here.
- These rules have the highest priority and will override or extend stack and universal rules.
`;
    fs.writeFileSync(LOCAL_INSTRUCTIONS_FILE, defaultInstructions, 'utf-8');
  }
}

/**
 * Reads the project configuration.
 */
export function readProjectConfig(): ProjectConfig {
  if (!isProjectInitialized()) {
    throw new Error('Project is not initialized. Run "karpathy init" first.');
  }
  const raw = fs.readFileSync(LOCAL_CONFIG_FILE, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Writes the project configuration.
 */
export function writeProjectConfig(config: ProjectConfig): void {
  if (!fs.existsSync(LOCAL_DIR)) {
    fs.mkdirSync(LOCAL_DIR, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_CONFIG_FILE,
    JSON.stringify(config, null, 2),
    'utf-8'
  );
}

/**
 * Reads the project-specific instructions.
 */
export function readProjectInstructions(): string {
  if (fs.existsSync(LOCAL_INSTRUCTIONS_FILE)) {
    return fs.readFileSync(LOCAL_INSTRUCTIONS_FILE, 'utf-8');
  }
  return '';
}

/**
 * Reads the global universal rules.
 */
export function readUniversalRules(): string {
  const universalPath = path.join(GLOBAL_RULES_DIR, 'universal.md');
  if (fs.existsSync(universalPath)) {
    return fs.readFileSync(universalPath, 'utf-8');
  }
  return '';
}

/**
 * Ensures global stack file exists and returns its path.
 * If stack rules don't exist globally, we initialize a placeholder file.
 */
export function ensureGlobalStack(stack: string): string {
  initGlobalConfig(); // Ensure global dirs exist
  const stackPath = path.join(GLOBAL_STACKS_DIR, `${stack.toLowerCase()}.md`);
  if (!fs.existsSync(stackPath)) {
    const placeholder = `# ${stack.charAt(0).toUpperCase() + stack.slice(1)} Standards

- Add rules specific to ${stack} here.
`;
    fs.writeFileSync(stackPath, placeholder, 'utf-8');
  }
  return stackPath;
}

/**
 * Reads the rules for a specific stack.
 */
export function readStackRules(stack: string): string {
  const stackPath = ensureGlobalStack(stack);
  if (fs.existsSync(stackPath)) {
    return fs.readFileSync(stackPath, 'utf-8');
  }
  return '';
}

/**
 * Lists all globally available stacks.
 */
export function listGlobalStacks(): string[] {
  initGlobalConfig();
  if (fs.existsSync(GLOBAL_STACKS_DIR)) {
    return fs.readdirSync(GLOBAL_STACKS_DIR)
      .filter(file => file.endsWith('.md'))
      .map(file => path.basename(file, '.md'));
  }
  return [];
}
