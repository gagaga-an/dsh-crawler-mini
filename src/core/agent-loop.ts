// src/core/agent-loop.ts
import { Session } from './session.js';
import { ToolRegistry } from './tools.js';
import { callLLM } from './llm.js';

// 修改了提示词：严禁它去 web_fetch 搜索引擎的页面，防止死循环
const SYSTEM_PROMPT = `你是一个网页抓取助手。你可以使用提供的工具来抓取网页内容。
请优先使用工具完成任务，如果需要多次抓取，可以多次调用工具。

【重要规则】：
1. 使用 web_search 时，如果返回了结果，请直接总结这些结果给用户，**绝对不要**再去使用 web_fetch 抓取搜索引擎（如 bing、baidu）的结果页面，因为页面太复杂你解析不出来。
2. 如果连续 2 次搜索都没有得到有效信息，请直接回答“抱歉，我无法找到相关信息”，不要无意义地反复调用工具。`;

export async function runAgentLoop(
  userMessage: string,
  toolRegistry: ToolRegistry,
  maxSteps = 8, // 将最大步数从 5 调到了 8，给它多一点容错空间
): Promise<string> {
  const session = new Session();
  session.append({ type: 'user_message', content: userMessage });

  const toolSchemas = toolRegistry.getSchemas();
  const messages: Array<{ role: string; content: string; tool_call_id?: string; tool_calls?: any[] }> = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...session.deriveMessages(),
  ];

  for (let step = 0; step < maxSteps; step++) {
    console.log(`\n--- Step ${step + 1} ---`);

    const response = await callLLM(messages, toolSchemas);

    if (!response.toolCalls || response.toolCalls.length === 0) {
      session.append({ type: 'assistant_message', content: response.content });
      return response.content;
    }

    session.append({
      type: 'assistant_message',
      content: response.content,
      toolCalls: response.toolCalls,
    });

    // 重新从 session 生成完整 messages（包含正确的 tool_calls 格式）
    messages.length = 0;
    messages.push({ role: 'system', content: SYSTEM_PROMPT });
    messages.push(...session.deriveMessages());

    for (const call of response.toolCalls) {
      console.log(`  执行工具: ${call.name}(${JSON.stringify(call.arguments)})`);
      const result = await toolRegistry.execute(call);
      console.log(`  结果长度: ${result.length} 字符`);
      session.append({ type: 'tool_result', toolCallId: call.id, content: result });

      // 重新生成 messages
      messages.length = 0;
      messages.push({ role: 'system', content: SYSTEM_PROMPT });
      messages.push(...session.deriveMessages());
    }
  }

  throw new Error(`超过最大步数 (${maxSteps})，Agent 未能完成任务`);
}