// src/core/tools.ts
import type { ToolCall } from './session.js';

// 定义所有工具必须遵守的“标准接口”（这就是插件规范）
export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
}

export class ToolRegistry {
  // 使用 Map 存储工具，方便快速查找
  private tools = new Map<string, ToolDefinition>();

  // 1. 插件注册：将外部写好的工具塞进工具箱
  register(tool: ToolDefinition) {
    this.tools.set(tool.name, tool);
  }

  // 2. 提供给大模型的“工具说明书”（符合 OpenAI 接口规范）
  getSchemas() {
    return Array.from(this.tools.values()).map(t => ({
      type: 'function' as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      },
    }));
  }

  // 3. 动态执行：模型决定调用哪个，就执行哪个
  async execute(call: ToolCall): Promise<string> {
    const tool = this.tools.get(call.name);
    if (!tool) return `错误：未找到工具 "${call.name}"`;
    
    try {
      // 核心解耦：Agent Loop 不需要知道 execute 内部是怎么实现的
      return await tool.execute(call.arguments);
    } catch (e: any) {
      // 即使工具报错，也把错误信息返回给模型，让模型自己决定下一步
      return `工具执行失败：${e.message}`;
    }
  }
}