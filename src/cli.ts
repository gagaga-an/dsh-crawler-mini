// src/cli.ts
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import 'dotenv/config';
import chalk from 'chalk';
import ora from 'ora';
import { ToolRegistry } from './core/tools.js';
import { runAgentLoop } from './core/agent-loop.js';
import { webFetchTool } from './tools/fetch-page.js';
import { webSearchTool } from './tools/search.js';

async function main() {
  // 1. 初始化工具注册中心（体现 Preset 插件管理）
  const registry = new ToolRegistry();
  registry.register(webSearchTool);
  registry.register(webFetchTool);

  // 2. 初始化命令行交互界面 (TUI)
  const rl = readline.createInterface({ input, output });

  // 美化启动界面
  console.log(chalk.blue.bold("====================================================="));
  console.log(chalk.green.bold("🚀 DSH Crawler CLI 启动成功!"));
  console.log(chalk.yellow("可用工具: ") + chalk.cyan("web_search") + " (联网搜索), " + chalk.cyan("web_fetch") + " (网页抓取)");
  console.log(chalk.gray("💡 提示: 输入 'exit' 退出程序。"));
  console.log(chalk.blue.bold("=====================================================\n"));

  // 3. 开启无限循环（REPL）
  while (true) {
    try {
      // 使用 chalk 给提示符上色
      const userInput = await rl.question(chalk.cyan.bold('👤 你: '));

      // 退出条件
      if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
        console.log(chalk.yellow("👋 感谢使用，再见！"));
        break;
      }

      // 忽略空输入
      if (!userInput.trim()) continue;

      // 使用 ora 创建加载动画
      const spinner = ora({
        text: chalk.magenta('Agent 正在思考并执行...'),
        spinner: 'dots',
      }).start();

      const startTime = Date.now();

      try {
        // 调用核心 Agent 循环
        const response = await runAgentLoop(userInput, registry);
        
        // 只要 Agent 没报错，就停止转圈并打勾
        const timeCost = ((Date.now() - startTime) / 1000).toFixed(1);
        spinner.succeed(chalk.green(`思考完成！(本次耗时 ${timeCost}s)`));

        // 使用 chalk 给最终回复上色（青色加粗）
        console.log(`\n${chalk.green.bold('🤖 Agent 最终回复:')}`);
        console.log(chalk.cyan.bold(response));
        console.log('\n');
      } catch (loopErr: any) {
        // 如果大模型或工具报错，停止动画并打叉
        spinner.fail(chalk.red('Agent 运行出错'));
        throw loopErr; // 抛出给外层 catch 统一处理
      }

    } catch (err: any) {
      // 捕获大模型 API 报错或超时，防止 CLI 崩溃
      console.error(chalk.red(`\n❌ 运行出错: ${err.message}\n`));
    }
  }

  rl.close();
}

// 启动程序
main();