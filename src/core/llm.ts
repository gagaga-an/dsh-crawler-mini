import type { ToolCall } from './session.js';

export interface LLMResponse {
  content: string;
  toolCalls?: ToolCall[];
}

export async function callLLM(messages: any[], tools: any[]): Promise<LLMResponse> {
  const body = {
    model: 'deepseek-chat',
    messages,
    tools,
    tool_choice: 'auto',
  };

  const resp = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errorText = await resp.text();
    throw new Error(`LLM API 请求失败: ${resp.status} - ${errorText}`);
  }

  const data = await resp.json();
  const choice = data.choices[0].message;

  const toolCalls = choice.tool_calls?.map((tc: any) => ({
    id: tc.id,
    name: tc.function.name,
    arguments: JSON.parse(tc.function.arguments),
  }));

  return {
    content: choice.content ?? '',
    toolCalls,
  };
}