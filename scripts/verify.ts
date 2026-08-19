import * as fs from 'fs';
import * as path from 'path';
import { detectStacks } from '../src/detector';
import { initGlobalConfig, initProjectConfig, readProjectConfig, writeProjectConfig } from '../src/config';
import { updateProjectInstructions } from '../src/engine';
import { adapters } from '../src/adapters';
import { MARKER_START, MARKER_END } from '../src/constants';

const TEST_DIR = path.join(__dirname, '..', 'scratch', 'test-project');

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ Assertion failed: ${message}`);
    process.exit(1);
  }
  console.log(`✓ Assertion passed: ${message}`);
}

async function runTests() {
  console.log('Starting Karpathy CLI integration tests...\n');

  // Setup: Clean and recreate test folder
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEST_DIR, { recursive: true });

  // 1. Write mock package.json and tsconfig.json
  fs.writeFileSync(
    path.join(TEST_DIR, 'package.json'),
    JSON.stringify({
      dependencies: {
        'react': '^18.0.0',
        'typescript': '^5.0.0'
      }
    }, null, 2),
    'utf-8'
  );
  fs.writeFileSync(path.join(TEST_DIR, 'tsconfig.json'), '{}', 'utf-8');

  // 2. Test Stack Detection
  console.log('Testing Stack Detection...');
  const detected = detectStacks(TEST_DIR);
  assert(detected.includes('nodejs'), 'Should detect nodejs');
  assert(detected.includes('typescript'), 'Should detect typescript');
  assert(detected.includes('react'), 'Should detect react');
  assert(!detected.includes('python'), 'Should not detect python');

  // 3. Test Global Configuration Initialization
  console.log('\nTesting Global Config Initialization...');
  initGlobalConfig();
  // Verify universal.md exists in home directory ~/.karpathy
  const os = require('os');
  const globalDir = path.join(os.homedir(), '.karpathy');
  assert(fs.existsSync(path.join(globalDir, 'rules', 'universal.md')), 'Global universal.md should exist');
  assert(fs.existsSync(path.join(globalDir, 'rules', 'stacks', 'typescript.md')), 'Global typescript.md should exist');

  // 4. Test Local Project Initialization
  console.log('\nTesting Project Config Initialization...');
  // We need to temporarily mock/override cwd or use a helper that does process.chdir.
  // To avoid side effects, let's temporarily change the current working directory to TEST_DIR
  const originalCwd = process.cwd();
  process.chdir(TEST_DIR);

  try {
    initProjectConfig(['typescript', 'react'], ['agents', 'claude', 'copilot', 'gemini']);
    assert(fs.existsSync('.karpathy/config.json'), 'Local config file should exist');
    assert(fs.existsSync('.karpathy/instructions.md'), 'Local instructions file should exist');

    const config = readProjectConfig();
    assert(config.stacks.includes('typescript'), 'typescript stack should be saved');
    assert(config.platforms.includes('claude'), 'claude platform should be saved');

    // 5. Test Rule Compilation and Output File Generation
    console.log('\nTesting Output File Generation...');
    updateProjectInstructions(TEST_DIR);

    assert(fs.existsSync('AGENTS.md'), 'AGENTS.md should be generated');
    assert(fs.existsSync('CLAUDE.md'), 'CLAUDE.md should be generated');
    assert(fs.existsSync('.github/copilot-instructions.md'), '.github/copilot-instructions.md should be generated');
    assert(fs.existsSync('GEMINI.md'), 'GEMINI.md should be generated');

    const geminiContent = fs.readFileSync('GEMINI.md', 'utf-8');
    assert(geminiContent.includes(MARKER_START), 'Should contain start marker');
    assert(geminiContent.includes(MARKER_END), 'Should contain end marker');
    assert(geminiContent.includes('# Universal Coding Standards'), 'Should contain universal rules');
    assert(geminiContent.includes('# TypeScript Standards'), 'Should contain typescript rules');
    assert(geminiContent.includes('# React Standards'), 'Should contain react rules');

    // 6. Test Safe Update and Preserving Manual Changes
    console.log('\nTesting Safe Update (Preserving Manual Content)...');
    
    // Write manual content outside of the markers in GEMINI.md
    const manualPre = '# Custom User Notes\n\nSome important manually defined notes.\n\n';
    const originalGeminiContent = fs.readFileSync('GEMINI.md', 'utf-8');
    fs.writeFileSync('GEMINI.md', manualPre + originalGeminiContent, 'utf-8');

    // Update rules again
    updateProjectInstructions(TEST_DIR);

    const updatedContent = fs.readFileSync('GEMINI.md', 'utf-8');
    assert(updatedContent.startsWith('# Custom User Notes'), 'Should preserve manual content at the top');
    assert(updatedContent.includes(MARKER_START), 'Should still contain start marker');
    assert(updatedContent.includes(MARKER_END), 'Should still contain end marker');

    // 7. Test Adding / Removing Stacks
    console.log('\nTesting Adding and Removing Stacks...');
    // Enable python stack
    const loadedConfig = readProjectConfig();
    loadedConfig.stacks.push('python');
    writeProjectConfig(loadedConfig);

    updateProjectInstructions(TEST_DIR);
    const withPythonContent = fs.readFileSync('GEMINI.md', 'utf-8');
    assert(withPythonContent.includes('# Python Standards'), 'Should include Python rules after adding it');

  } finally {
    process.chdir(originalCwd);
  }

  // Clean up
  fs.rmSync(TEST_DIR, { recursive: true, force: true });
  console.log('\n✅ All integration tests passed successfully!');
}

runTests().catch(e => {
  console.error('Test execution failed:', e);
  process.exit(1);
});
