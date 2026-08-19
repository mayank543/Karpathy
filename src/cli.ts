import { Command } from 'commander';
import pc from 'picocolors';
import prompts from 'prompts';
import * as fs from 'fs';
import * as path from 'path';
import {
  initGlobalConfig,
  initProjectConfig,
  isProjectInitialized,
  readProjectConfig,
  writeProjectConfig,
  listGlobalStacks,
  ensureGlobalStack
} from './config';
import { detectStacks } from './detector';
import { adapters } from './adapters';
import { updateProjectInstructions } from './engine';

const program = new Command();

program
  .name('karpathy')
  .description('Personal coding-standards and AI-agent instruction manager')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize Karpathy in the current repository')
  .action(async () => {
    try {
      console.log(pc.cyan('Initializing Karpathy...'));

      // Ensure global configuration ~/.karpathy is set up
      initGlobalConfig();

      const projectDir = process.cwd();

      // Detect stacks
      const detected = detectStacks(projectDir);
      if (detected.length > 0) {
        console.log(pc.green(`Detected technologies: ${detected.join(', ')}`));
      } else {
        console.log(pc.yellow('No specific technologies detected automatically.'));
      }

      // Prepare list of choices for stacks
      const globalStacks = listGlobalStacks();
      const allChoices = Array.from(new Set([...globalStacks, ...detected]));
      const stackChoices = allChoices.map(stack => ({
        title: stack,
        value: stack,
        selected: detected.includes(stack)
      }));

      // Prepare list of choices for platforms
      const platformChoices = adapters.map(adapter => ({
        title: adapter.name,
        value: adapter.id,
        selected: adapter.detect(projectDir) || adapter.id === 'agents' // default AGENTS to true or if detected
      }));

      // Prompt user
      const response = await prompts([
        {
          type: 'multiselect',
          name: 'stacks',
          message: 'Select the stack rules to include in this project:',
          choices: stackChoices,
          hint: '- Space to select, Enter to submit'
        },
        {
          type: 'multiselect',
          name: 'platforms',
          message: 'Select the AI coding platforms to generate files for:',
          choices: platformChoices,
          hint: '- Space to select, Enter to submit'
        }
      ]);

      if (!response.stacks || !response.platforms) {
        console.log(pc.yellow('Initialization cancelled.'));
        process.exit(0);
      }

      // Write config files
      initProjectConfig(response.stacks, response.platforms);
      console.log(pc.green('Project configuration created in .karpathy/'));

      // Compile and write output files
      const results = updateProjectInstructions(projectDir);
      console.log(pc.cyan('\nGenerated native instruction files:'));
      for (const res of results) {
        console.log(pc.green(`  ✓ ${path.relative(projectDir, res.filePath)}`));
      }

      console.log(pc.bold(pc.green('\nKarpathy successfully initialized!')));
    } catch (error: any) {
      console.error(pc.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('status')
  .description('View the current Karpathy configuration and project status')
  .action(() => {
    try {
      if (!isProjectInitialized()) {
        console.log(pc.yellow('Karpathy is not initialized in this project.'));
        console.log('Run ' + pc.cyan('karpathy init') + ' to get started.');
        return;
      }

      const config = readProjectConfig();
      const projectDir = process.cwd();

      console.log(pc.bold(pc.cyan('--- Karpathy Status ---')));
      console.log(`${pc.bold('Active Stacks:')} ${config.stacks.length > 0 ? config.stacks.join(', ') : 'None'}`);
      console.log(`${pc.bold('Target Platforms:')} ${config.platforms.length > 0 ? config.platforms.join(', ') : 'None'}`);

      console.log(pc.bold(pc.cyan('\nTarget Instruction Files:')));
      for (const platformId of config.platforms) {
        const adapter = adapters.find(a => a.id === platformId);
        if (!adapter) {
          console.log(pc.red(`  ✗ Unknown platform: ${platformId}`));
          continue;
        }

        const filePath = adapter.getFilePath(projectDir);
        const relativePath = path.relative(projectDir, filePath);
        if (fs.existsSync(filePath)) {
          console.log(`  ${pc.green('✓')} ${relativePath} (${pc.dim('exists')})`);
        } else {
          console.log(`  ${pc.yellow('?')} ${relativePath} (${pc.red('missing')})`);
        }
      }
      console.log();
    } catch (error: any) {
      console.error(pc.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('update')
  .description('Update generated AI instruction files with current rules')
  .action(() => {
    try {
      if (!isProjectInitialized()) {
        console.log(pc.yellow('Karpathy is not initialized in this project.'));
        console.log('Run ' + pc.cyan('karpathy init') + ' to get started.');
        return;
      }

      console.log(pc.cyan('Updating generated instruction files...'));
      const projectDir = process.cwd();
      const results = updateProjectInstructions(projectDir);

      for (const res of results) {
        console.log(pc.green(`  ✓ Updated ${path.relative(projectDir, res.filePath)}`));
      }
      console.log(pc.green('Rules updated successfully.'));
    } catch (error: any) {
      console.error(pc.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('add <stack>')
  .description('Add a technology stack rule to the project')
  .action((stack: string) => {
    try {
      if (!isProjectInitialized()) {
        console.log(pc.yellow('Karpathy is not initialized in this project.'));
        console.log('Run ' + pc.cyan('karpathy init') + ' to get started.');
        return;
      }

      const config = readProjectConfig();
      const normalizedStack = stack.toLowerCase();

      if (config.stacks.includes(normalizedStack)) {
        console.log(pc.yellow(`Stack "${stack}" is already enabled in this project.`));
        return;
      }

      // Ensure stack template file exists in ~/.karpathy
      ensureGlobalStack(normalizedStack);

      // Add to config and save
      config.stacks.push(normalizedStack);
      writeProjectConfig(config);
      console.log(pc.green(`Added stack "${stack}" to project configuration.`));

      // Regenerate files
      updateProjectInstructions(process.cwd());
      console.log(pc.green('Regenerated instruction files.'));
    } catch (error: any) {
      console.error(pc.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('remove <stack>')
  .description('Remove a technology stack rule from the project')
  .action((stack: string) => {
    try {
      if (!isProjectInitialized()) {
        console.log(pc.yellow('Karpathy is not initialized in this project.'));
        console.log('Run ' + pc.cyan('karpathy init') + ' to get started.');
        return;
      }

      const config = readProjectConfig();
      const normalizedStack = stack.toLowerCase();

      if (!config.stacks.includes(normalizedStack)) {
        console.log(pc.yellow(`Stack "${stack}" is not enabled in this project.`));
        return;
      }

      // Remove from list
      config.stacks = config.stacks.filter(s => s !== normalizedStack);
      writeProjectConfig(config);
      console.log(pc.green(`Removed stack "${stack}" from project configuration.`));

      // Regenerate files
      updateProjectInstructions(process.cwd());
      console.log(pc.green('Regenerated instruction files.'));
    } catch (error: any) {
      console.error(pc.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Parse commands
program.parse(process.argv);
