export interface ProjectConfig {
    stacks: string[];
    platforms: string[];
}
/**
 * Initializes the global ~/.karpathy directory with default configurations and templates.
 */
export declare function initGlobalConfig(): void;
/**
 * Checks if the project is initialized with Karpathy configuration.
 */
export declare function isProjectInitialized(): boolean;
/**
 * Initializes the project-local .karpathy directory and config files.
 */
export declare function initProjectConfig(stacks: string[], platforms: string[]): void;
/**
 * Reads the project configuration.
 */
export declare function readProjectConfig(): ProjectConfig;
/**
 * Writes the project configuration.
 */
export declare function writeProjectConfig(config: ProjectConfig): void;
/**
 * Reads the project-specific instructions.
 */
export declare function readProjectInstructions(): string;
/**
 * Reads the global universal rules.
 */
export declare function readUniversalRules(): string;
/**
 * Ensures global stack file exists and returns its path.
 * If stack rules don't exist globally, we initialize a placeholder file.
 */
export declare function ensureGlobalStack(stack: string): string;
/**
 * Reads the rules for a specific stack.
 */
export declare function readStackRules(stack: string): string;
/**
 * Lists all globally available stacks.
 */
export declare function listGlobalStacks(): string[];
