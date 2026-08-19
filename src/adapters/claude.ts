import * as fs from 'fs';
import * as path from 'path';
import { PlatformAdapter } from './index';

export class ClaudeAdapter implements PlatformAdapter {
  id = 'claude';
  name = 'CLAUDE.md (Claude Code)';

  getFilePath(projectDir: string): string {
    return path.join(projectDir, 'CLAUDE.md');
  }

  detect(projectDir: string): boolean {
    return fs.existsSync(path.join(projectDir, 'CLAUDE.md'));
  }
}
