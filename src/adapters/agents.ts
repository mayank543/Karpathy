import * as fs from 'fs';
import * as path from 'path';
import { PlatformAdapter } from './index';

export class AgentsAdapter implements PlatformAdapter {
  id = 'agents';
  name = 'AGENTS.md (AGENTS standard)';

  getFilePath(projectDir: string): string {
    return path.join(projectDir, 'AGENTS.md');
  }

  detect(projectDir: string): boolean {
    return (
      fs.existsSync(path.join(projectDir, 'AGENTS.md')) ||
      fs.existsSync(path.join(projectDir, '.agents'))
    );
  }
}
