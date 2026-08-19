"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adapters = void 0;
exports.getAdapterById = getAdapterById;
const agents_1 = require("./agents");
const claude_1 = require("./claude");
const copilot_1 = require("./copilot");
const gemini_1 = require("./gemini");
exports.adapters = [
    new agents_1.AgentsAdapter(),
    new claude_1.ClaudeAdapter(),
    new copilot_1.CopilotAdapter(),
    new gemini_1.GeminiAdapter()
];
function getAdapterById(id) {
    return exports.adapters.find(adapter => adapter.id === id);
}
