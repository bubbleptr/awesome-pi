import type { Locale } from './catalog';

function copy(enHeading: string, zhHeading: string, enIntro: string, zhIntro: string) {
  return {
    en: { heading: enHeading, intro: enIntro },
    zh: { heading: zhHeading, intro: zhIntro },
  };
}

export const directoryCopy: Record<string, Record<Locale, { heading: string; intro: string }>> = {
  all: copy(
    'Pi Coding Agent resource directory', 'Pi Coding Agent 资源目录',
    'Browse Pi extensions, themes, clients and editor integrations by task. Search in English or Chinese to find a project by name.',
    '按用途浏览 Pi 扩展、主题、客户端和编辑器集成，也可以用中文或英文搜索项目名称和功能。',
  ),
  packages: copy(
    'Pi Coding Agent packages', 'Pi Coding Agent 扩展包',
    'Find packages for web search, code review and session management. Check the full package name and publisher before installing.',
    '按功能查找联网搜索、代码审查和会话管理扩展。遇到同名包时，安装前先核对完整包名和发布者。',
  ),
  themes: copy(
    'Pi terminal themes', 'Pi 终端主题',
    'Pick a color scheme for the Pi terminal, try a pack with light and dark variants, or sync Pi with your system appearance.',
    '为 Pi 终端挑选配色。经常切换明暗模式时，可以搭配成对的深浅主题和跟随系统外观的切换工具。',
  ),
  integrations: copy(
    'Pi editor integrations', 'Pi 编辑器集成',
    'Connect Pi to Zed over ACP, run it inside VS Code, or share the active file and selection from your editor with a Pi session.',
    '通过 ACP 把 Pi 接入 Zed，在 VS Code 中使用 Pi，或把编辑器里的当前文件和选区发送到终端会话。',
  ),
  durable: copy(
    'Apps and libraries built on Pi Durable', '基于 Pi Durable 的应用与库',
    'Explore self-hosted agents, chat bots and storage backends. Check where each project saves sessions and how it resumes after a restart.',
    '浏览自托管代理、聊天机器人和存储后端。部署前先确认会话数据存在哪里，以及服务重启后如何恢复任务。',
  ),
  clients: copy(
    'Pi clients and SDKs', 'Pi 客户端与 SDK',
    'Run Pi from a desktop app, browser or Python script. Check whether the client bundles Pi or starts a local CLI over RPC.',
    '从桌面应用、浏览器或 Python 脚本操作 Pi。部分客户端内置 Pi，另一些需要通过 RPC 启动本机的 Pi 命令行程序。',
  ),
  distributions: copy(
    'Alternative Pi distributions', 'Pi 替代发行版',
    'Explore standalone agents built on Pi, including oh-my-pi and mu. Check built-in tools and package compatibility before switching.',
    '了解 oh-my-pi 和 mu 等基于 Pi 的独立发行版。迁移现有配置前，先核对内置工具和常用扩展的兼容性。',
  ),
  community: copy(
    'Pi community resources', 'Pi 社区资源',
    'Check community reports on which Pi packages work with oh-my-pi and find a compatibility badge for your project README.',
    '在社区维护的插件目录查看 Pi 扩展在 oh-my-pi 上的兼容性报告，或为项目 README 添加状态徽章。',
  ),

  'web-access-search': copy(
    'Web search and page fetching for Pi', 'Pi 联网搜索与网页提取',
    'Find tools that search the web, fetch a URL as Markdown or extract text from PDFs. Check which providers require an API key.',
    '按需求选择联网搜索、网页转 Markdown 或 PDF 文本提取工具。配置前先查看所用服务是否需要 API 密钥。',
  ),
  'mcp-adapter': copy(
    'MCP adapters for Pi', 'Pi 的 MCP 适配器',
    'Use an adapter to call MCP tools from Pi, or set up an MCP bridge so Claude or Codex can delegate tasks to a Pi session.',
    '需要在 Pi 里调用外部工具时，可用 MCP 适配器。要让 Claude 或 Codex 把任务交给 Pi，可用 MCP 桥接服务。',
  ),
  subagents: copy(
    'Pi subagent extensions', 'Pi 子代理扩展',
    'Delegate tasks in parallel or pass results from one agent to the next. For concurrent edits, look for Git worktree isolation.',
    '可将独立任务并行委派给子代理，也可让它们依次接力。涉及并发改动时，留意是否支持用 Git 工作树隔离文件。',
  ),
  'ui-enhancement': copy(
    'Pi terminal interface extensions', 'Pi 终端界面增强扩展',
    'Track costs in the status bar, fold long tool output or ask a side question with /btw while the main session keeps running.',
    '用状态栏查看费用，折叠冗长的工具输出，或在主会话运行时用 /btw 单独提问，保持主对话连贯。',
  ),
  'security-permission': copy(
    'Pi security and permission tools', 'Pi 安全与权限工具',
    'Choose controls for command approval, file access and output redaction. Check which tools enforce rules and which only log activity.',
    '按需配置命令审批、文件访问限制和敏感信息脱敏。启用前确认工具会主动拦截操作，还是仅记录活动。',
  ),
  'dev-tools-code-intelligence': copy(
    'Pi developer tools and code intelligence', 'Pi 开发工具与代码智能',
    'Use fuzzy search to locate files, syntax trees to match code patterns, or a language server to find references and rename symbols.',
    '用模糊搜索定位文件，用语法树匹配代码结构，或通过语言服务器查找引用、重命名符号和查看诊断。',
  ),
  'persistent-memory': copy(
    'Persistent memory for Pi', 'Pi 跨会话记忆扩展',
    'Carry project decisions across Pi sessions with Markdown journals or searchable memory. Check what gets saved automatically and where.',
    '通过 Markdown 日志或可检索的记忆库跨会话保留项目决策。选择前先确认哪些内容会自动写入，以及存储位置。',
  ),
  'context-management': copy(
    'Pi context management tools', 'Pi 上下文管理工具',
    'Trim noisy command output, load skills on demand or summarize long sessions. Check how to retrieve the original text after compaction.',
    '精简命令输出、按需加载技能，或为长会话生成摘要。若后续要核对细节，先确认压缩后能否找回原文。',
  ),
  'loop-engineering': copy(
    'Ralph loops in Pi', 'Pi 中的 Ralph 循环',
    'Start each iteration with a fresh context by replaying the first prompt. Keep goals and completion criteria in that prompt.',
    '让代理清空当前上下文并重新执行首条提示。每轮都会从这条提示开始，适合把目标和完成条件写在其中。',
  ),
  'code-review': copy(
    'Code review tools for Pi', 'Pi 代码审查工具',
    'Review uncommitted changes, a branch diff or a GitHub pull request. Choose a tool that can annotate the lines you want to discuss.',
    '根据审查范围选择工具，查看未提交改动、分支差异或 GitHub PR。需要逐行讨论时，可选支持代码批注的扩展。',
  ),
  'task-management': copy(
    'Pi task and workflow extensions', 'Pi 任务管理与工作流扩展',
    'Track task dependencies, split work across Git worktrees or set a goal with /goal. Check how each extension decides when to stop.',
    '跟踪任务依赖，用 Git 工作树拆分并行工作，或通过 /goal 设定目标。连续执行前先了解扩展如何判断任务完成。',
  ),
  'plan-mode': copy(
    'Read-only plan mode for Pi', 'Pi 只读规划模式',
    'Add a read-only /plan command to Pi. Explore a repository, clarify requirements and review the proposed steps before editing code.',
    '为 Pi 添加只读的 /plan 命令，用它了解仓库、澄清需求，再逐项检查实施计划，确认改动范围后开始编码。',
  ),
  'background-tasks': copy(
    'Background tasks in Pi', 'Pi 后台任务工具',
    'Keep a dev server or test watcher running during a Pi session. Let a process exit or a matching log line wake the agent.',
    '让开发服务器或测试进程在会话期间持续运行。可以随时查看后台日志，或让指定的日志内容和进程退出事件唤醒代理。',
  ),
  'browser-automation': copy(
    'Browser automation for Pi', 'Pi 浏览器自动化工具',
    'Use a signed-in Chrome profile or run a headless browser. If you need screenshots, check whether the browser renders the page visually.',
    '可复用已登录的 Chrome 配置，也可启动无头浏览器。若要用截图核对页面布局，先确认所选工具支持图形渲染。',
  ),
  'communication-collaboration': copy(
    'Agent communication in Pi', 'Pi 代理通信与协作',
    'Let a subagent ask its parent for a decision, exchange messages between local Pi sessions or connect an agent to Telegram.',
    '让子代理向主会话请求决策，在本机多个 Pi 会话之间传递消息，或通过 Telegram 与代理交流。',
  ),
  utilities: copy(
    'Pi utilities', 'Pi 实用工具',
    'Check account quotas, switch models or preview Markdown from Pi. For model routing, check whether a tool suggests or applies changes.',
    '在 Pi 中查询账号额度、切换模型或预览 Markdown。使用模型路由工具时，留意它只提供建议还是会自动切换。',
  ),
  'package-collections': copy(
    'Pi extension collections', 'Pi 扩展合集',
    'Explore bundles of extensions, skills and themes. Check which parts you can install separately to avoid duplicating existing commands.',
    '浏览打包发布的扩展、技能和主题。已有自定义配置时，先看哪些组件可以单独安装，避免重复注册同名命令。',
  ),

  'dark-themes': copy(
    'Dark themes for Pi', 'Pi 深色主题',
    'Try the deep blues of Tokyo Night or the warmer tones of Catppuccin Mocha. Check how comments and diffs read on your terminal background.',
    '从 Tokyo Night 的深蓝到 Catppuccin Mocha 的暖色，挑选深色配色时可先看注释和代码差异是否清晰。',
  ),
  'light-themes': copy(
    'Light themes for Pi', 'Pi 浅色主题',
    'Explore Catppuccin Latte, Rosé Pine Dawn and the light version of Flexoki. Check the contrast of pale text in a bright room.',
    '试试 Catppuccin Latte、Rosé Pine Dawn 和浅色 Flexoki，在明亮环境里看看浅色文字是否容易辨认。',
  ),
  'theme-packs': copy(
    'Pi theme packs', 'Pi 主题合集',
    'Try several palettes in one install. Look for familiar iTerm2 color schemes or choose a pack with paired light and dark variants.',
    '一次安装多套配色，可选从终端配色移植的主题合集，或带有成对深浅版本的套装，方便在白天和夜间切换。',
  ),
  'featured-themes': copy(
    'Specialized themes for Pi', 'Pi 特色主题',
    'Match your ANSI terminal palette, give each workspace a distinct color or try a high-contrast theme for an e-ink display.',
    '沿用终端的 ANSI 配色，用不同颜色区分工作区，或为电子墨水屏挑选高对比度、低色彩的主题。',
  ),
  'theme-tools': copy(
    'Pi theme switching and sync tools', 'Pi 主题切换与同步工具',
    'Switch themes by command or time of day, or sync Pi with macOS or Ghostty. Check which appearance changes your terminal can report.',
    '用命令或按时间切换主题，也可以跟随 macOS 或 Ghostty 的配色变化。自动同步前先确认终端能否通知外观变化。',
  ),
};
