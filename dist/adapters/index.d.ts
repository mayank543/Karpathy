export interface PlatformAdapter {
    id: string;
    name: string;
    getFilePath(projectDir: string): string;
    detect(projectDir: string): boolean;
}
export declare const adapters: PlatformAdapter[];
export declare function getAdapterById(id: string): PlatformAdapter | undefined;
