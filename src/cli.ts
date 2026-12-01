// src/cli.ts
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import 'dotenv/config';
import chalk from 'chalk';
import ora from 'ora';
import boxen from 'boxen';
import { marked } from 'marked';
import { markedTerminal } from 'marked-terminal';

import { ToolRegistry } from './core/tools.js';
import { runAgentLoop } from './core/agent-loop.js';
import { webFetchTool } from './tools/fetch-page.js';
import { webSearchTool } from './tools/search.js';

// ==========================================
// 1. 初始化 Markdown 终端渲染器 (让表格、加粗变好看)
// ==========================================
marked.use(markedTerminal() as any);

// ==========================================
// 2. TUI 视觉封装函数
// ==========================================

// 极简中文启动面板
function printWelcome() {
  const banner = [
    chalk.cyan.bold('DSH CRAWLER MINI'),
    chalk.gray('极简 TypeScript 智能体框架'),
    '',
    `${chalk.cyan('●')} ${chalk.white('预设:')} ${chalk.yellow('默认 (全功能访问)')}`,
    `${chalk.cyan('●')} ${chalk.white('工具:')} ${chalk.green('web_search')} (联网搜索), ${chalk.green('web_fetch')} (网页抓取)`,
    `${chalk.cyan('●')} ${chalk.white('退出:')} ${chalk.gray('输入 "exit" 或按 Ctrl+C')}`,
  ].join('\n');

  console.log('\n' + boxen(banner, {
    padding: { top: 0, bottom: 0, left: 2, right: 2 },
    margin: 1,
    borderStyle: 'round',
    borderColor: 'cyan',
    title: '系统已就绪',
    titleAlignment: 'center'
  }));
}

// 带有 Markdown 渲染的回复输出
function printReply(response: string, timeCost: string) {
  console.log(chalk.dim(`\n──────────────────────────────────────────────────`));
  console.log(`${chalk.magenta('🤖 Agent')} ${chalk.dim(`(耗时 ${timeCost}s)`)}`);
  
  try {
    // 核心：使用 marked 将 Markdown 文本转换为终端彩色表格/高亮
    const rendered = marked.parse(response) as string;
    // marked-terminal 渲染出来的自带换行，直接输出
    console.log(rendered);
  } catch (e) {
    // 如果渲染失败，回退到原始打印
    console.log(chalk.cyan(response));
  }
  
  console.log(chalk.dim(`──────────────────────────────────────────────────\n`));
}

// ==========================================
// 3. 主函数
// ==========================================

async function main() {
  // 初始化工具注册中心（体现 Preset 插件管理）
  const registry = new ToolRegistry();
  registry.register(webSearchTool);
  registry.register(webFetchTool);

  // 初始化命令行交互界面
  const rl = readline.createInterface({ input, output });

  // 监听关闭事件，防止程序因流关闭而静默退出
  rl.on('close', () => {
    console.log(chalk.dim('\n会话已结束。'));
    process.exit(0);
  });

  // 打印整齐的中文启动界面
  printWelcome();

  // 开启无限循环（REPL）
  while (true) {
    try {
      // 每次询问前，强制恢复输入流的监听
      input.resume();

      // 中文极简输入提示符
      const userInput = await rl.question(chalk.green.bold('👤 你: '));

      // 防止 userInput 为空导致报错崩溃
      if (!userInput || typeof userInput !== 'string') continue;

      const trimmedInput = userInput.trim().toLowerCase();

      // 退出条件
      if (trimmedInput === 'exit' || trimmedInput === 'quit') {
        console.log(chalk.yellow('\n👋 感谢使用，再见！\n'));
        break;
      }

      // 忽略空输入
      if (!trimmedInput) continue;

      // 中文加载动画
      const spinner = ora({
        text: chalk.dim('Agent 正在思考并执行...'),
        spinner: 'dots12',
        color: 'cyan'
      }).start();

      const startTime = Date.now();

      try {
        // 调用核心 Agent 循环
        const response = await runAgentLoop(userInput, registry);
        
        const timeCost = ((Date.now() - startTime) / 1000).toFixed(1);
        spinner.stop(); 

        // 调用带渲染功能的输出函数
        printReply(response, timeCost);

      } catch (loopErr: any) {
        spinner.fail(chalk.red('Agent 运行出错'));
        throw loopErr; // 抛出给外层 catch 统一处理
      }

    } catch (err: any) {
      // 如果是用户按了 Ctrl+D 导致流关闭，优雅退出
      if (err.message && err.message.includes('readline was closed')) {
        console.log(chalk.yellow('\n输入流已关闭，退出程序。\n'));
        break;
      }
      // 捕获大模型 API 报错或超时，防止 CLI 崩溃
      console.error(chalk.bgRed.white(`\n 运行出错: ${err.message} \n`));
    }
  }

  rl.close();
}

// 启动程序
main();