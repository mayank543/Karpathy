import * as fs from 'fs';
import * as path from 'path';
import { PlatformAdapter } from './index';

export class GeminiAdapter implements PlatformAdapter {
  id = 'gemini';
  name = 'GEMINI.md (Gemini/Antigravity)';

  getFilePath(projectDir: string): string {
    return path.join(projectDir, 'GEMINI.md');
  }

  detect(projectDir: string): boolean {
    return (
      fs.existsSync(path.join(projectDir, 'GEMINI.md')) ||
      fs.existsSync(path.join(projectDir, '.gemini'))
    );
  }
}
