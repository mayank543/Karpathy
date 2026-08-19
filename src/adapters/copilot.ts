import * as fs from 'fs';
import * as path from 'path';
import { PlatformAdapter } from './index';

export class CopilotAdapter implements PlatformAdapter {
  id = 'copilot';
  name = '.github/copilot-instructions.md (GitHub Copilot)';

  getFilePath(projectDir: string): string {
    return path.join(projectDir, '.github', 'copilot-instructions.md');
  }

  detect(projectDir: string): boolean {
    return (
      fs.existsSync(path.join(projectDir, '.github', 'copilot-instructions.md')) ||
      fs.existsSync(path.join(projectDir, '.github'))
    );
  }
}
