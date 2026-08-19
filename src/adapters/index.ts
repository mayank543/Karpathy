import { AgentsAdapter } from './agents';
import { ClaudeAdapter } from './claude';
import { CopilotAdapter } from './copilot';
import { GeminiAdapter } from './gemini';

export interface PlatformAdapter {
  id: string;
  name: string;
  getFilePath(projectDir: string): string;
  detect(projectDir: string): boolean;
}

export const adapters: PlatformAdapter[] = [
  new AgentsAdapter(),
  new ClaudeAdapter(),
  new CopilotAdapter(),
  new GeminiAdapter()
];

export function getAdapterById(id: string): PlatformAdapter | undefined {
  return adapters.find(adapter => adapter.id === id);
}
