export interface ToolCall {
  id: string;
  name: string;
  arguments: any;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: any;
  execute: (args: any) => Promise<string>;
}

export type SessionEvent =
  | { type: 'user_message'; content: string }
  | { type: 'assistant_message'; content: string; toolCalls?: ToolCall[] }
  | { type: 'tool_result'; toolCallId: string; content: string };

export interface LLMResponse {
  content: string;
  toolCalls?: ToolCall[];
}