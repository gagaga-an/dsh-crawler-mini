export interface ToolCall {
  id: string;
  name: string;
  arguments: any;
}

export type SessionEvent =
  | { type: 'user_message'; content: string }
  | { type: 'assistant_message'; content: string; toolCalls?: ToolCall[] }
  | { type: 'tool_result'; toolCallId: string; content: string };

export class Session {
  private events: SessionEvent[] = [];

  append(event: SessionEvent) {
    this.events.push(event);
  }

  deriveMessages() {
    const messages = [];
    for (const ev of this.events) {
      if (ev.type === 'user_message') {
        messages.push({ role: 'user', content: ev.content });
      }
      if (ev.type === 'assistant_message') {
        const toolCalls = ev.toolCalls?.map(tc => ({
          id: tc.id,
          type: 'function',
          function: { name: tc.name, arguments: JSON.stringify(tc.arguments) },
        }));
        messages.push({ role: 'assistant', content: ev.content, tool_calls: toolCalls });
      }
      if (ev.type === 'tool_result') {
        messages.push({ role: 'tool', content: ev.content, tool_call_id: ev.toolCallId });
      }
    }
    return messages;
  }
}