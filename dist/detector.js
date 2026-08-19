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
exports.detectStacks = detectStacks;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Deterministically detects the stack elements of the repository at projectDir.
 * Conservative scanning based on configuration files and dependencies.
 */
function detectStacks(projectDir) {
    const stacks = [];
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
        }
        catch (e) {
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
    }
    catch (e) {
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
