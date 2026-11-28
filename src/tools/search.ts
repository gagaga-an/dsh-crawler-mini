// src/tools/search.ts
import type { ToolDefinition } from '../core/tools.js';

export const webSearchTool: ToolDefinition = {
  name: 'web_search',
  description: '在互联网上搜索信息，返回搜索结果的标题、链接和摘要。',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: '搜索关键词' },
    },
    required: ['query'],
  },
  async execute(args) {
    const query = args.query as string;
    const apiKey = process.env.TAVILY_API_KEY;
    
    if (!apiKey) return '缺少 TAVILY_API_KEY，请在 .env 文件中配置';
    
    try {
      const resp = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query: query,
          search_depth: 'basic',
          max_results: 4,
        }),
      });

      if (!resp.ok) return `搜索失败，状态码: ${resp.status}`;
      
      const data = await resp.json();
      const results = data.results.map((r: any) => 
        `标题: ${r.title}\n链接: ${r.url}\n摘要: ${r.content}`
      );
      
      return results.length > 0 ? results.join('\n\n') : '未找到搜索结果';
    } catch (error: any) {
      return `搜索失败: ${error.message}`;
    }
  },
};