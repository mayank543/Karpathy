import { PlatformAdapter } from './index';
export declare class GeminiAdapter implements PlatformAdapter {
    id: string;
    name: string;
    getFilePath(projectDir: string): string;
    detect(projectDir: string): boolean;
}
