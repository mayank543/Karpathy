import { PlatformAdapter } from './index';
export declare class AgentsAdapter implements PlatformAdapter {
    id: string;
    name: string;
    getFilePath(projectDir: string): string;
    detect(projectDir: string): boolean;
}
