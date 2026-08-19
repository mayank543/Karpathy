import { PlatformAdapter } from './index';
export declare class CopilotAdapter implements PlatformAdapter {
    id: string;
    name: string;
    getFilePath(projectDir: string): string;
    detect(projectDir: string): boolean;
}
