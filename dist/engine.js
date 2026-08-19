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
exports.compileRules = compileRules;
exports.updateFileContent = updateFileContent;
exports.updateProjectInstructions = updateProjectInstructions;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const constants_1 = require("./constants");
const config_1 = require("./config");
const adapters_1 = require("./adapters");
/**
 * Compiles universal, stack-specific, and project-specific rules.
 */
function compileRules() {
    const config = (0, config_1.readProjectConfig)();
    const projectInstructions = (0, config_1.readProjectInstructions)().trim();
    const universalRules = (0, config_1.readUniversalRules)().trim();
    const sections = [];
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
        const stackSections = [];
        for (const stack of config.stacks) {
            const rules = (0, config_1.readStackRules)(stack).trim();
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
function updateFileContent(filePath, compiledRules) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    const wrapped = `${constants_1.MARKER_START}\n${compiledRules}\n${constants_1.MARKER_END}`;
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const startIdx = content.indexOf(constants_1.MARKER_START);
        const endIdx = content.indexOf(constants_1.MARKER_END);
        if (startIdx !== -1 && endIdx !== -1) {
            // Replace existing block
            const before = content.substring(0, startIdx);
            const after = content.substring(endIdx + constants_1.MARKER_END.length);
            const updated = before + wrapped + after;
            fs.writeFileSync(filePath, updated, 'utf-8');
        }
        else {
            // Append to the end
            const separator = content.endsWith('\n') ? '\n' : '\n\n';
            const updated = content + separator + wrapped + '\n';
            fs.writeFileSync(filePath, updated, 'utf-8');
        }
    }
    else {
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
function updateProjectInstructions(projectDir) {
    const config = (0, config_1.readProjectConfig)();
    const compiled = compileRules();
    const results = [];
    for (const platformId of config.platforms) {
        const adapter = (0, adapters_1.getAdapterById)(platformId);
        if (!adapter) {
            continue;
        }
        const filePath = adapter.getFilePath(projectDir);
        updateFileContent(filePath, compiled);
        results.push({ filePath, updated: true });
    }
    return results;
}
