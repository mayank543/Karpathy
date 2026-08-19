import * as fs from 'fs';
import * as path from 'path';
import { MARKER_START, MARKER_END } from './constants';
import {
  readProjectConfig,
  readProjectInstructions,
  readStackRules,
  readUniversalRules
} from './config';
import { getAdapterById } from './adapters';

/**
 * Compiles universal, stack-specific, and project-specific rules.
 */
export function compileRules(): string {
  const config = readProjectConfig();
  const projectInstructions = readProjectInstructions().trim();
  const universalRules = readUniversalRules().trim();

  const sections: string[] = [];

  // Metadata / Guidance header for the LLM
  sections.push(`> [!IMPORTANT]
> **Rule Precedence:** If instructions conflict, prioritize them in the following order:
> 1. Explicit user instruction for the current task (highest precedence)
> 2. Project-specific instructions
> 3. Stack-specific rules
> 4. Universal rules (lowest precedence)`);

  // 1. Project-Specific Instructions
  if (projectInstructions) {
    sections.push(`## Project-Specific Instructions

${projectInstructions}`);
  }

  // 2. Stack-Specific Rules
  if (config.stacks && config.stacks.length > 0) {
    const stackSections: string[] = [];
    for (const stack of config.stacks) {
      const rules = readStackRules(stack).trim();
      if (rules) {
        stackSections.push(rules);
      }
    }

    if (stackSections.length > 0) {
      sections.push(`## Stack-Specific Rules

${stackSections.join('\n\n')}`);
    }
  }

  // 3. Universal Rules
  if (universalRules) {
    sections.push(`## Universal Rules

${universalRules}`);
  }

  return sections.join('\n\n');
}

/**
 * Safely updates a platform instruction file.
 */
export function updateFileContent(filePath: string, compiledRules: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const wrapped = `${MARKER_START}\n${compiledRules}\n${MARKER_END}`;

  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const startIdx = content.indexOf(MARKER_START);
    const endIdx = content.indexOf(MARKER_END);

    if (startIdx !== -1 && endIdx !== -1) {
      // Replace existing block
      const before = content.substring(0, startIdx);
      const after = content.substring(endIdx + MARKER_END.length);
      const updated = before + wrapped + after;
      fs.writeFileSync(filePath, updated, 'utf-8');
    } else {
      // Append to the end
      const separator = content.endsWith('\n') ? '\n' : '\n\n';
      const updated = content + separator + wrapped + '\n';
      fs.writeFileSync(filePath, updated, 'utf-8');
    }
  } else {
    // Create new file with explanation
    const initialContent = `# AI Coding Instructions

This file defines coding standards and rules for AI coding assistants.
Karpathy manages the section below. Manual edits outside the markers are preserved.

${wrapped}
`;
    fs.writeFileSync(filePath, initialContent, 'utf-8');
  }
}

/**
 * Compiles rules and writes them to all active platform files.
 */
export function updateProjectInstructions(projectDir: string): { filePath: string; updated: boolean }[] {
  const config = readProjectConfig();
  const compiled = compileRules();
  const results: { filePath: string; updated: boolean }[] = [];

  for (const platformId of config.platforms) {
    const adapter = getAdapterById(platformId);
    if (!adapter) {
      continue;
    }

    const filePath = adapter.getFilePath(projectDir);
    updateFileContent(filePath, compiled);
    results.push({ filePath, updated: true });
  }

  return results;
}
