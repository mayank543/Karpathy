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
exports.initGlobalConfig = initGlobalConfig;
exports.isProjectInitialized = isProjectInitialized;
exports.initProjectConfig = initProjectConfig;
exports.readProjectConfig = readProjectConfig;
exports.writeProjectConfig = writeProjectConfig;
exports.readProjectInstructions = readProjectInstructions;
exports.readUniversalRules = readUniversalRules;
exports.ensureGlobalStack = ensureGlobalStack;
exports.readStackRules = readStackRules;
exports.listGlobalStacks = listGlobalStacks;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const constants_1 = require("./constants");
/**
 * Initializes the global ~/.karpathy directory with default configurations and templates.
 */
function initGlobalConfig() {
    if (!fs.existsSync(constants_1.GLOBAL_DIR)) {
        fs.mkdirSync(constants_1.GLOBAL_DIR, { recursive: true });
    }
    if (!fs.existsSync(constants_1.GLOBAL_RULES_DIR)) {
        fs.mkdirSync(constants_1.GLOBAL_RULES_DIR, { recursive: true });
    }
    if (!fs.existsSync(constants_1.GLOBAL_STACKS_DIR)) {
        fs.mkdirSync(constants_1.GLOBAL_STACKS_DIR, { recursive: true });
    }
    // Write default universal rules if they don't exist
    const universalPath = path.join(constants_1.GLOBAL_RULES_DIR, 'universal.md');
    if (!fs.existsSync(universalPath)) {
        fs.writeFileSync(universalPath, constants_1.DEFAULT_UNIVERSAL_RULES, 'utf-8');
    }
    // Write default stack rules if they don't exist
    for (const [stack, content] of Object.entries(constants_1.DEFAULT_STACK_RULES)) {
        const stackPath = path.join(constants_1.GLOBAL_STACKS_DIR, `${stack}.md`);
        if (!fs.existsSync(stackPath)) {
            fs.writeFileSync(stackPath, content, 'utf-8');
        }
    }
}
/**
 * Checks if the project is initialized with Karpathy configuration.
 */
function isProjectInitialized() {
    return fs.existsSync(constants_1.LOCAL_CONFIG_FILE);
}
/**
 * Initializes the project-local .karpathy directory and config files.
 */
function initProjectConfig(stacks, platforms) {
    if (!fs.existsSync(constants_1.LOCAL_DIR)) {
        fs.mkdirSync(constants_1.LOCAL_DIR, { recursive: true });
    }
    const initialConfig = {
        stacks: Array.from(new Set(stacks)),
        platforms: Array.from(new Set(platforms))
    };
    fs.writeFileSync(constants_1.LOCAL_CONFIG_FILE, JSON.stringify(initialConfig, null, 2), 'utf-8');
    if (!fs.existsSync(constants_1.LOCAL_INSTRUCTIONS_FILE)) {
        const defaultInstructions = `# Project-Specific Instructions

- Define your project-specific instructions, guidelines, and exceptions here.
- These rules have the highest priority and will override or extend stack and universal rules.
`;
        fs.writeFileSync(constants_1.LOCAL_INSTRUCTIONS_FILE, defaultInstructions, 'utf-8');
    }
}
/**
 * Reads the project configuration.
 */
function readProjectConfig() {
    if (!isProjectInitialized()) {
        throw new Error('Project is not initialized. Run "karpathy init" first.');
    }
    const raw = fs.readFileSync(constants_1.LOCAL_CONFIG_FILE, 'utf-8');
    return JSON.parse(raw);
}
/**
 * Writes the project configuration.
 */
function writeProjectConfig(config) {
    if (!fs.existsSync(constants_1.LOCAL_DIR)) {
        fs.mkdirSync(constants_1.LOCAL_DIR, { recursive: true });
    }
    fs.writeFileSync(constants_1.LOCAL_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}
/**
 * Reads the project-specific instructions.
 */
function readProjectInstructions() {
    if (fs.existsSync(constants_1.LOCAL_INSTRUCTIONS_FILE)) {
        return fs.readFileSync(constants_1.LOCAL_INSTRUCTIONS_FILE, 'utf-8');
    }
    return '';
}
/**
 * Reads the global universal rules.
 */
function readUniversalRules() {
    const universalPath = path.join(constants_1.GLOBAL_RULES_DIR, 'universal.md');
    if (fs.existsSync(universalPath)) {
        return fs.readFileSync(universalPath, 'utf-8');
    }
    return '';
}
/**
 * Ensures global stack file exists and returns its path.
 * If stack rules don't exist globally, we initialize a placeholder file.
 */
function ensureGlobalStack(stack) {
    initGlobalConfig(); // Ensure global dirs exist
    const stackPath = path.join(constants_1.GLOBAL_STACKS_DIR, `${stack.toLowerCase()}.md`);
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
function readStackRules(stack) {
    const stackPath = ensureGlobalStack(stack);
    if (fs.existsSync(stackPath)) {
        return fs.readFileSync(stackPath, 'utf-8');
    }
    return '';
}
/**
 * Lists all globally available stacks.
 */
function listGlobalStacks() {
    initGlobalConfig();
    if (fs.existsSync(constants_1.GLOBAL_STACKS_DIR)) {
        return fs.readdirSync(constants_1.GLOBAL_STACKS_DIR)
            .filter(file => file.endsWith('.md'))
            .map(file => path.basename(file, '.md'));
    }
    return [];
}
