/**
 * Deterministically detects the stack elements of the repository at projectDir.
 * Conservative scanning based on configuration files and dependencies.
 */
export declare function detectStacks(projectDir: string): string[];
