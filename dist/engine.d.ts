/**
 * Compiles universal, stack-specific, and project-specific rules.
 */
export declare function compileRules(): string;
/**
 * Safely updates a platform instruction file.
 */
export declare function updateFileContent(filePath: string, compiledRules: string): void;
/**
 * Compiles rules and writes them to all active platform files.
 */
export declare function updateProjectInstructions(projectDir: string): {
    filePath: string;
    updated: boolean;
}[];
