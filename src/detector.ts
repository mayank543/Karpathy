import * as fs from 'fs';
import * as path from 'path';

/**
 * Deterministically detects the stack elements of the repository at projectDir.
 * Conservative scanning based on configuration files and dependencies.
 */
export function detectStacks(projectDir: string): string[] {
  const stacks: string[] = [];

  // 1. package.json parsing
  const packageJsonPath = path.join(projectDir, 'package.json');
  if (fs.existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

      stacks.push('nodejs'); // If package.json exists, it's a Node.js project environment

      if (deps['typescript']) {
        stacks.push('typescript');
      }
      if (deps['react'] || deps['react-dom']) {
        stacks.push('react');
      }
      if (deps['next']) {
        stacks.push('nextjs');
      }
      if (deps['express']) {
        stacks.push('express');
      }
      if (deps['@prisma/client'] || deps['prisma']) {
        stacks.push('prisma');
      }
    } catch (e) {
      // Ignored or logged in debug; keep execution safe
    }
  }

  // 2. tsconfig.json detection
  const tsconfigPath = path.join(projectDir, 'tsconfig.json');
  if (fs.existsSync(tsconfigPath) && !stacks.includes('typescript')) {
    stacks.push('typescript');
  }

  // 3. next.config.* detection
  try {
    const files = fs.readdirSync(projectDir);
    const hasNextConfig = files.some(file => file.startsWith('next.config.'));
    if (hasNextConfig && !stacks.includes('nextjs')) {
      if (!stacks.includes('react')) {
        stacks.push('react');
      }
      stacks.push('nextjs');
    }
  } catch (e) {
    // Ignore read errors
  }

  // 4. prisma/schema.prisma detection
  const prismaSchemaPath = path.join(projectDir, 'prisma', 'schema.prisma');
  if (fs.existsSync(prismaSchemaPath) && !stacks.includes('prisma')) {
    stacks.push('prisma');
  }

  // 5. Python indicators
  const pythonIndicators = [
    'requirements.txt',
    'pyproject.toml',
    'Pipfile',
    'setup.py',
    'manage.py',
    'environment.yml'
  ];
  const hasPython = pythonIndicators.some(file => fs.existsSync(path.join(projectDir, file)));
  if (hasPython) {
    stacks.push('python');
  }

  // 6. Frontend indicator
  if (stacks.includes('react') || stacks.includes('nextjs')) {
    stacks.push('frontend');
  }

  return Array.from(new Set(stacks));
}
