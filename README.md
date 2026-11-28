# DSH 最小形态 Agent 爬虫系统 (dsh-crawler-mini)

本项目实现了基于大语言模型（DeepSeek）和第三方搜索 API（Tavily）的最小形态 Agent 工具。

## 功能特性
- 基于 ReAct 模式的 Agent Loop 多轮思考循环。
- 预设（Preset）插件架构，支持动态注册工具（`web_search`, `web_fetch`）。
- 命令行 TUI 聊天界面，支持加载动画与结果高亮。

## 快速开始
1. 安装依赖：`pnpm install`
2. 配置环境变量：复制 `.env.example` 为 `.env`，填入你的 API Key。
3. 运行项目：`pnpm dev`

## 架构说明
- `src/core/agent-loop.ts`: 核心推理循环。
- `src/core/tools.ts`: 插件注册中心。
- `src/tools/`: 具体工具实现。
- `src/cli.ts`: 终端交互入口。