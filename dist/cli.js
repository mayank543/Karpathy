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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const picocolors_1 = __importDefault(require("picocolors"));
const prompts_1 = __importDefault(require("prompts"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_1 = require("./config");
const detector_1 = require("./detector");
const adapters_1 = require("./adapters");
const engine_1 = require("./engine");
const program = new commander_1.Command();
program
    .name('karpathy')
    .description('Personal coding-standards and AI-agent instruction manager')
    .version('1.0.0');
program
    .command('init')
    .description('Initialize Karpathy in the current repository')
    .action(async () => {
    try {
        console.log(picocolors_1.default.cyan('Initializing Karpathy...'));
        // Ensure global configuration ~/.karpathy is set up
        (0, config_1.initGlobalConfig)();
        const projectDir = process.cwd();
        // Detect stacks
        const detected = (0, detector_1.detectStacks)(projectDir);
        if (detected.length > 0) {
            console.log(picocolors_1.default.green(`Detected technologies: ${detected.join(', ')}`));
        }
        else {
            console.log(picocolors_1.default.yellow('No specific technologies detected automatically.'));
        }
        // Prepare list of choices for stacks
        const globalStacks = (0, config_1.listGlobalStacks)();
        const allChoices = Array.from(new Set([...globalStacks, ...detected]));
        const stackChoices = allChoices.map(stack => ({
            title: stack,
            value: stack,
            selected: detected.includes(stack)
        }));
        // Prepare list of choices for platforms
        const platformChoices = adapters_1.adapters.map(adapter => ({
            title: adapter.name,
            value: adapter.id,
            selected: adapter.detect(projectDir) || adapter.id === 'agents' // default AGENTS to true or if detected
        }));
        // Prompt user
        const response = await (0, prompts_1.default)([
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
            console.log(picocolors_1.default.yellow('Initialization cancelled.'));
            process.exit(0);
        }
        // Write config files
        (0, config_1.initProjectConfig)(response.stacks, response.platforms);
        console.log(picocolors_1.default.green('Project configuration created in .karpathy/'));
        // Compile and write output files
        const results = (0, engine_1.updateProjectInstructions)(projectDir);
        console.log(picocolors_1.default.cyan('\nGenerated native instruction files:'));
        for (const res of results) {
            console.log(picocolors_1.default.green(`  ✓ ${path.relative(projectDir, res.filePath)}`));
        }
        console.log(picocolors_1.default.bold(picocolors_1.default.green('\nKarpathy successfully initialized!')));
    }
    catch (error) {
        console.error(picocolors_1.default.red(`Error: ${error.message}`));
        process.exit(1);
    }
});
program
    .command('status')
    .description('View the current Karpathy configuration and project status')
    .action(() => {
    try {
        if (!(0, config_1.isProjectInitialized)()) {
            console.log(picocolors_1.default.yellow('Karpathy is not initialized in this project.'));
            console.log('Run ' + picocolors_1.default.cyan('karpathy init') + ' to get started.');
            return;
        }
        const config = (0, config_1.readProjectConfig)();
        const projectDir = process.cwd();
        console.log(picocolors_1.default.bold(picocolors_1.default.cyan('--- Karpathy Status ---')));
        console.log(`${picocolors_1.default.bold('Active Stacks:')} ${config.stacks.length > 0 ? config.stacks.join(', ') : 'None'}`);
        console.log(`${picocolors_1.default.bold('Target Platforms:')} ${config.platforms.length > 0 ? config.platforms.join(', ') : 'None'}`);
        console.log(picocolors_1.default.bold(picocolors_1.default.cyan('\nTarget Instruction Files:')));
        for (const platformId of config.platforms) {
            const adapter = adapters_1.adapters.find(a => a.id === platformId);
            if (!adapter) {
                console.log(picocolors_1.default.red(`  ✗ Unknown platform: ${platformId}`));
                continue;
            }
            const filePath = adapter.getFilePath(projectDir);
            const relativePath = path.relative(projectDir, filePath);
            if (fs.existsSync(filePath)) {
                console.log(`  ${picocolors_1.default.green('✓')} ${relativePath} (${picocolors_1.default.dim('exists')})`);
            }
            else {
                console.log(`  ${picocolors_1.default.yellow('?')} ${relativePath} (${picocolors_1.default.red('missing')})`);
            }
        }
        console.log();
    }
    catch (error) {
        console.error(picocolors_1.default.red(`Error: ${error.message}`));
        process.exit(1);
    }
});
program
    .command('update')
    .description('Update generated AI instruction files with current rules')
    .action(() => {
    try {
        if (!(0, config_1.isProjectInitialized)()) {
            console.log(picocolors_1.default.yellow('Karpathy is not initialized in this project.'));
            console.log('Run ' + picocolors_1.default.cyan('karpathy init') + ' to get started.');
            return;
        }
        console.log(picocolors_1.default.cyan('Updating generated instruction files...'));
        const projectDir = process.cwd();
        const results = (0, engine_1.updateProjectInstructions)(projectDir);
        for (const res of results) {
            console.log(picocolors_1.default.green(`  ✓ Updated ${path.relative(projectDir, res.filePath)}`));
        }
        console.log(picocolors_1.default.green('Rules updated successfully.'));
    }
    catch (error) {
        console.error(picocolors_1.default.red(`Error: ${error.message}`));
        process.exit(1);
    }
});
program
    .command('add <stack>')
    .description('Add a technology stack rule to the project')
    .action((stack) => {
    try {
        if (!(0, config_1.isProjectInitialized)()) {
            console.log(picocolors_1.default.yellow('Karpathy is not initialized in this project.'));
            console.log('Run ' + picocolors_1.default.cyan('karpathy init') + ' to get started.');
            return;
        }
        const config = (0, config_1.readProjectConfig)();
        const normalizedStack = stack.toLowerCase();
        if (config.stacks.includes(normalizedStack)) {
            console.log(picocolors_1.default.yellow(`Stack "${stack}" is already enabled in this project.`));
            return;
        }
        // Ensure stack template file exists in ~/.karpathy
        (0, config_1.ensureGlobalStack)(normalizedStack);
        // Add to config and save
        config.stacks.push(normalizedStack);
        (0, config_1.writeProjectConfig)(config);
        console.log(picocolors_1.default.green(`Added stack "${stack}" to project configuration.`));
        // Regenerate files
        (0, engine_1.updateProjectInstructions)(process.cwd());
        console.log(picocolors_1.default.green('Regenerated instruction files.'));
    }
    catch (error) {
        console.error(picocolors_1.default.red(`Error: ${error.message}`));
        process.exit(1);
    }
});
program
    .command('remove <stack>')
    .description('Remove a technology stack rule from the project')
    .action((stack) => {
    try {
        if (!(0, config_1.isProjectInitialized)()) {
            console.log(picocolors_1.default.yellow('Karpathy is not initialized in this project.'));
            console.log('Run ' + picocolors_1.default.cyan('karpathy init') + ' to get started.');
            return;
        }
        const config = (0, config_1.readProjectConfig)();
        const normalizedStack = stack.toLowerCase();
        if (!config.stacks.includes(normalizedStack)) {
            console.log(picocolors_1.default.yellow(`Stack "${stack}" is not enabled in this project.`));
            return;
        }
        // Remove from list
        config.stacks = config.stacks.filter(s => s !== normalizedStack);
        (0, config_1.writeProjectConfig)(config);
        console.log(picocolors_1.default.green(`Removed stack "${stack}" from project configuration.`));
        // Regenerate files
        (0, engine_1.updateProjectInstructions)(process.cwd());
        console.log(picocolors_1.default.green('Regenerated instruction files.'));
    }
    catch (error) {
        console.error(picocolors_1.default.red(`Error: ${error.message}`));
        process.exit(1);
    }
});
// Parse commands
program.parse(process.argv);
