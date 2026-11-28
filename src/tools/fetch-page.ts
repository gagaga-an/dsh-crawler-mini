import type { ToolDefinition } from '../core/tools.js';

export const webFetchTool: ToolDefinition = {
  name: 'web_fetch',
  description: '抓取指定 URL 的网页，返回去除 HTML 标签后的纯文本内容。',
  parameters: {
    type: 'object',
    properties: {
      url: { type: 'string', description: '要抓取的完整 URL' },
    },
    required: ['url'],
  },
  async execute(args) {
    const url = args.url as string;
    try {
      const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!resp.ok) return `抓取失败，HTTP 状态码: ${resp.status}`;
      const html = await resp.text();
      const text = html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return text.slice(0, 5000) || '页面内容为空';
    } catch (error: any) {
      return `抓取失败: ${error.message}`;
    }
  },
};