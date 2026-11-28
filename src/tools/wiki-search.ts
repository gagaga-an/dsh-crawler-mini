import type { ToolDefinition } from '../core/tools.js';

export const wikiSearchTool: ToolDefinition = {
  name: 'wiki_search',
  description: '搜索维基百科，返回页面的标题和精简摘要。',
  parameters: {
    type: 'object',
    properties: { query: { type: 'string', description: '搜索关键词' } },
    required: ['query'],
  },
  async execute(args) {
    const query = args.query as string;
    try {
      // 维基百科官方公开 API
      const url = `https://zh.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&utf8=1`;
      const resp = await fetch(url);
      const data = await resp.json();
      
      if (!data.query || !data.query.search) return '未找到相关维基百科条目。';
      
      return data.query.search.slice(0, 3).map((item: any) => 
        `标题: ${item.title}\n摘要: ${item.snippet.replace(/<[^>]+>/g, '')}`
      ).join('\n\n');
    } catch (error: any) {
      return `搜索失败: ${error.message}`;
    }
  },
};