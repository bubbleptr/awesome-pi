[English](./README.en.md) | 中文

# Awesome Pi [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

[浏览网站](https://piindex.dev/zh/) · 按分类搜索资源、阅读介绍并复制安装命令。

> 社区维护的 [Pi Coding Agent](https://pi.dev) Package 精选列表。Pi 是由 earendil-works 开发的终端 AI 编程助手，拥有丰富的 Package 生态。本列表收录的扩展、技能和主题主要由社区作者发布，收录不代表 Pi 官方发布或背书。

[![浏览 Pi Index 网站](./site/public/pi-index-badge.svg)](https://piindex.dev/zh/?utm_source=github&utm_medium=referral&utm_campaign=readme&utm_content=badge-zh)
[![Pi](https://img.shields.io/badge/Pi-v0.84+-blue.svg)](https://pi.dev)
[![Packages](https://img.shields.io/badge/Packages-5500+-green.svg)](https://pi.dev/packages)
[![License](https://img.shields.io/badge/License-CC0-lightgrey.svg)](https://creativecommons.org/publicdomain/zero/1.0/)

[Pi Coding Agent](https://pi.dev) 是一个 AI Coding Harness 框架，其 Package 机制支持扩展（Extensions）、技能（Skills）、主题（Themes）和提示词模板（Prompt Templates）。本列表精选社区 Package，帮助开发者打造高效的 AI 编程环境。

```
# 安装 Pi 核心 CLI
curl -fsSL https://pi.dev/install.sh | sh

# 安装社区 Package（示例）
pi install npm:context-mode

# 查看已安装的 Pi Package
pi list
```

---

## Contents

- [Packages](#packages)
  - [Web Access & Search](#web-access--search)
  - [MCP Adapter](#mcp-adapter)
  - [Subagents](#subagents)
  - [UI Enhancement](#ui-enhancement)
  - [Security & Permission](#security--permission)
  - [Dev Tools & Code Intelligence](#dev-tools--code-intelligence)
  - [Persistent Memory](#persistent-memory)
  - [Context Management](#context-management)
  - [Loop Engineering](#loop-engineering)
  - [Code Review](#code-review)
  - [Task Management](#task-management)
  - [Plan Mode](#plan-mode)
  - [Background Tasks](#background-tasks)
  - [Browser Automation](#browser-automation)
  - [Communication & Collaboration](#communication--collaboration)
  - [Utilities](#utilities)
  - [Package Collections](#package-collections)
- [Themes](#themes)
  - [Dark Themes](#dark-themes)
  - [Light Themes](#light-themes)
  - [Theme Packs](#theme-packs)
  - [Featured Themes](#featured-themes)
  - [Theme Tools](#theme-tools)
- [Editor Integration](#editor-integration)
- [Built on Pi Durable](#built-on-pi-durable)
- [Clients & SDKs](#clients--sdks)
- [Alternative Distributions](#alternative-distributions)
- [Community Resources](#community-resources)

---

## Packages

> **包名与来源**：`npm:` 仅表示从 npm 安装；`name` 和 `@scope/name` 都可以是社区包名。`@scope` 是 npm 命名空间，有无 scope 都不能作为 Pi 官方身份的判断依据。请按各项目提供的完整包名安装，并核对发布者和源码仓库。参见 [npm scope 说明](https://docs.npmjs.com/about-scopes/)。
>
> [pi.dev/packages](https://pi.dev/packages) 是生态包目录，收录不代表 Pi 官方发布、审核或背书；[Pi Package 文档](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md) 说明了 npm / Git 分发方式和目录发现机制。
>
> [Pi 官方核心](https://github.com/earendil-works/pi)（如 `@earendil-works/pi-coding-agent`）、[上游扩展示例](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions)与各作者独立发布的 Package 应分别看待。某个功能有官方示例，不代表实现该功能的社区包也是官方发布。

### Web Access & Search

Web 搜索和内容获取 Package，让 Pi 能够访问互联网信息。

- 🔥 [pi-web-access](https://github.com/nicobailon/pi-web-access) - Web 搜索、URL 获取、PDF 提取与 YouTube 理解；默认免 Key 搜索使用 Exa MCP，按配置降级，DuckDuckGo 需显式选择。`pi install npm:pi-web-access`
- 🔥 [@juicesharp/rpiv-web-tools](https://github.com/juicesharp/rpiv-mono) - 可插拔 Web 搜索（Brave, Tavily, Serper, Exa, Jina, Firecrawl, SearXNG, Ollama）。`pi install npm:@juicesharp/rpiv-web-tools`
- 🔥 [@ollama/pi-web-search](https://pi.dev/packages/@ollama/pi-web-search) - 使用 Ollama Web 搜索和获取 API。`pi install npm:@ollama/pi-web-search`
- [pi-better-web-search](https://github.com/zhexusun10/pi-better-web-search) - 单一 provider-native `web_search` 工具，原样返回服务商结果（不合并、不重排、不摘要），并在已认证服务商间自动降级；原生 DeepSeek Search/Fetch，支持 DeepSeek/Gemini/Ollama 的 URL 分析。`pi install npm:pi-better-web-search`
- [pi-smart-fetch](https://github.com/Thinkscape/agent-smart-fetch) - 桌面浏览器 TLS 模拟，批量获取，多格式输出（markdown/html/text/json）。`pi install npm:pi-smart-fetch`
- [@narumitw/pi-firecrawl](https://github.com/narumiruna/pi-extensions) - Firecrawl 驱动的网页抓取、爬取、URL 发现和 Web 搜索。`pi install npm:@narumitw/pi-firecrawl`
- [@code-yeongyu/pi-webfetch](https://github.com/code-yeongyu/pi-webfetch) - URL 内容获取，支持 markdown/plain text/raw HTML。`pi install git:github.com/code-yeongyu/pi-webfetch`
- [@code-yeongyu/pi-websearch](https://github.com/code-yeongyu/pi-websearch) - Provider-backed Web 搜索，带配置门控和 TUI 状态。`pi install git:github.com/code-yeongyu/pi-websearch`
- [webfox](https://github.com/mavam/webfox) - 多服务商联网搜索、网页提取、带来源回答与深度研究，提供 CLI、库与 Pi 扩展；webfox/durable 入口可将同一套工具装进 Pi Durable 宿主。`pi install npm:webfox`
- [@keenable/pi-search](https://pi.dev/packages/@keenable/pi-search) - Keenable 联网搜索与网页抓取（返回干净 Markdown），注册为原生工具 `keenable_search`、`keenable_fetch`；默认无需 API Key（公共额度按 IP 限流），设置 `KEENABLE_API_KEY` 可解除每小时上限。`pi install npm:@keenable/pi-search`
- [pi-free-search](https://github.com/terry2010/pi-free-search) - 多引擎联网搜索，支持结果去重排序和失败冷却。默认搜索无需 API 密钥，部分来源需密钥或单独启用。并行模式会向多个服务商发送查询。 作者：[terry2010](https://github.com/terry2010)。 `pi install npm:pi-free-search`
- [youtube-transcript-skills](https://github.com/tubeagentkit/youtube-transcript-skills) - 获取 YouTube 视频字幕/文字稿（视频可用的字幕语言，可选时间戳），并可搜索视频与频道的 Agent 技能，基于 GetYouTubeTranscript API；需要付费的 GetYouTubeTranscript API Key（注册赠送 100 免费积分）。`pi install git:github.com/tubeagentkit/youtube-transcript-skills`
- [@gagansd/pi-web-search](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-web-search) - 用 `search` 搜索网页和代码、读取链接，返回带出处的结果，可选用模型重排。默认无需 API 密钥，查询会发送给外部搜索服务。需 Pi 1.0+ 和 Node 22.19+。作者：[GaganSD](https://github.com/GaganSD)。MIT。`pi install npm:@gagansd/pi-web-search`

---

### MCP Adapter

MCP (Model Context Protocol) 适配 Package，连接外部工具生态。

- 🔥 [pi-mcp-adapter](https://github.com/nicobailon/pi-mcp-adapter) - 按需发现与调用 MCP 工具，支持惰性启动、元数据缓存和可选直接工具。作者估计代理定义约 200 Token，不含发现结果及调用内容。`pi install npm:pi-mcp-adapter`
- [pi-durabletask-mcp](https://github.com/Nyarlathoteppppp/pi-durabletask-mcp) - Nyarlathoteppppp 维护的外部 MCP 桥接，让 Claude/Codex 委派 Pi，支持 steer、同会话 follow_up 和可选 SQLite 重启恢复；需已配置的全局 Pi，非 Pi 扩展。`npm install -g pi-durabletask-mcp`
- [toolcue](https://github.com/AbderrhmanAbdellatif/toolcue) - 替换 Pi 的 `tool_search`，在本地按名称、描述、参数和服务器匹配延迟加载的工具。默认启用 5 个匹配项，另可启用最多 3 个提供所需 ID 的工具。搜索本身无需模型、密钥或网络，不代为调用工具。需 Pi 1.2+。作者：[AbderrhmanAbdellatif](https://github.com/AbderrhmanAbdellatif)。 `pi install npm:toolcue`

> MCP 生态对接：[Bright Data Web MCP](https://github.com/earendil-works/pi/discussions/76), [Scrapeless MCP](https://github.com/earendil-works/pi/discussions/74)，以及任何兼容 MCP 的服务器。

---

### Subagents

子代理 Package，支持任务委托、并行执行和多代理编排。

- 🔥 [pi-subagents](https://github.com/nicobailon/pi-subagents) - Nico Bailon（nicobailon）维护的社区子代理扩展，支持链式、并行执行和 TUI 澄清。`pi install npm:pi-subagents`
- 🔥 [@tintinweb/pi-subagents](https://github.com/tintinweb/pi-subagents) - Claude Code 风格子代理，在宿主 SDK 会话中运行，支持并行后台任务、实时 widget 和可选 Git worktree 隔离。`pi install npm:@tintinweb/pi-subagents`
- 🔥 [@gotgenes/pi-subagents](https://pi.dev/packages/@gotgenes/pi-subagents) - tintinweb 的友好分支。`pi install npm:@gotgenes/pi-subagents`
- [@narumitw/pi-subagents](https://github.com/narumiruna/pi-extensions) - 单/并行/链式执行模式的子代理。`pi install npm:@narumitw/pi-subagents`
- [pi-interactive-subagents](https://github.com/HazAT/pi-interactive-subagents) - 异步交互式子代理，完全非阻塞，支持多路复用器。`pi install git:github.com/HazAT/pi-interactive-subagents`
- [pi-agent-bus](https://github.com/kylebrodeur/pi-agent-bus) - 基于 MessageBus pub/sub 的 Agent 编排运行时。`pi install npm:pi-agent-bus`
- [roach-pi](https://github.com/tmdgusya/roach-pi) - 严格工程纪律多代理编排套件（clarify→goal→verifier→subagent→review→LSP→MCP）。`pi install git:github.com/tmdgusya/roach-pi`
- 🔥 [pi-fabric](https://github.com/monotykamary/pi-fabric) - 可编程工具运行时：在受检 TypeScript 里编排核心工具、MCP、agent 与工作流。`pi install npm:pi-fabric`
- 🔥 [@quintinshaw/pi-dynamic-workflows](https://github.com/QuintinShaw/pi-dynamic-workflows) - 把一次请求扇出到隔离子代理，按任务路由模型并交叉校验。`pi install npm:@quintinshaw/pi-dynamic-workflows`
- [@gagansd/pi-subagents](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-subagents) - 轻量级子代理扩展，在独立的原生 Pi 会话中并行执行任务，支持只读与可编辑模式，完成后统一返回报告。作者：[GaganSD](https://github.com/GaganSD)。MIT。`pi install npm:@gagansd/pi-subagents`

---

### UI Enhancement

终端 UI 增强 Package，提升交互体验。

- 🔥 [@narumitw/pi-statusline](https://github.com/narumiruna/pi-extensions) - 丰富的状态栏，显示模型、工具、git 分支、上下文使用、token 总计、费用和时间。`pi install npm:@narumitw/pi-statusline`
- 🔥 [pi-powerline-footer](https://pi.dev/packages/pi-powerline-footer) - Powerline 风格的状态栏扩展。`pi install npm:pi-powerline-footer`
- 🔥 [pi-btw](https://github.com/dbachelder/pi-btw) - `/btw` 侧边问题命令，不污染主对话。多版本可选（dbachelder 原版、juicesharp 版、Naru 版）。`pi install npm:pi-btw`
- 🔥 [@juicesharp/rpiv-voice](https://github.com/juicesharp/rpiv-mono) - `/voice` 本机 Whisper 听写，无云、无 API key。`pi install npm:@juicesharp/rpiv-voice`
- [@sfgartland/better-pi-voice](https://github.com/sfgartland/better-pi-voice) - 流式语音输入，云端 Deepgram 或本地 Parakeet 皆可；从仓库、会话与开发者术语中挖掘 keyterm 来偏置识别结果，并带回放与抢救式恢复，断线也不丢句子。`pi install npm:@sfgartland/better-pi-voice`
- [pi-caveman](https://github.com/jonjonrankin/pi-caveman) - 让 Pi 像 caveman 一样说话，减少约 75% 输出 token。`pi install npm:pi-caveman`
- [whimsical](https://github.com/mitsuhiko/agent-stuff) - 将 "thinking..." 替换为有趣随机短语（如 "Hiking through the headers..."）。`pi install git:github.com/mitsuhiko/agent-stuff`
- [notify](https://github.com/mitsuhiko/agent-stuff) - 代理完成时桌面通知（OSC 777）。`pi install git:github.com/mitsuhiko/agent-stuff`
- [@narumitw/pi-caffeinate](https://github.com/narumiruna/pi-extensions) - 跨平台防止睡眠，长提示处理时保持唤醒。`pi install npm:@narumitw/pi-caffeinate`
- [pi-ext](https://github.com/tomsej/pi-ext) - 综合 UI 套件：leader-key 浮动面板、powerline footer、工具药丸标签、telescope 模糊查找。`pi install git:github.com/tomsej/pi-ext`
- [@juicesharp/rpiv-btw](https://github.com/juicesharp/rpiv-mono) - juicesharp 版 btw 侧对话。`pi install npm:@juicesharp/rpiv-btw`
- [pi-code-render](https://github.com/chengyayu/pi-code-render) - 把代码块渲染成带 `[COPY]` 一键复制按钮的主题配色卡片，点击卡片可切回原始围栏文本；复制成功后在页脚短暂提示，不污染对话。`pi install npm:pi-code-render`
- [pi-starline](https://github.com/Andy8647/pi-starline) - Starship 风格状态栏、Opencode 风格编辑器边框，以及全屏模式下的鼠标操作：拖选复制、点击展开单个工具框、点击定位光标；配色支持 `$ref` 复用。`pi install npm:pi-starline`
- [pi-tidy](https://github.com/Andy8647/pi-tidy) - 工具调用折叠：一次回复的多个调用压成一行，点开看单条；编辑 diff 并排显示且限制高度，失败行和后台任务不会被折进去。`pi install npm:pi-tidy`
- [pi-ghostty-tab](https://github.com/Andy8647/pi-ghostty-tab) - 把 Ghostty 标签页标题当状态提示用：spinner、任务摘要，跑完 / 失败 / 等待回答时换图标，标签页不在前台时发系统通知。`pi install npm:pi-ghostty-tab`
- [pi-webman](https://github.com/steelburn/pi-webman) - 浏览器里的 Pi 驾驶舱：实时对话流、token 通量、上下文压力、模型核心、思考档位、工具负载、活动日志，以及 `/` 命令补全与键盘驱动的指令面板；本地回环 Web UI，零运行时依赖。`pi install npm:pi-webman`
- [@spinejit/pi-compact-tree](https://github.com/GhabiX/pi-compact-tree) - Pi 终端 UI 的紧凑执行树扩展：将工具调用折叠为单行摘要、思考过程收敛为标题，配套无边框输入区、单行状态栏与主题。作者：[GhabiX](https://github.com/GhabiX)。Apache-2.0。`pi install npm:@spinejit/pi-compact-tree`
- [@spinejit/pi-btw-cached](https://github.com/GhabiX/pi-btw-cached) - 复用提示词缓存前缀的 `/btw` 旁路提问命令：在主会话运行期间基于同一缓存前缀提问，不调用工具、不写入会话历史。作者：[GhabiX](https://github.com/GhabiX)。Apache-2.0。`pi install npm:@spinejit/pi-btw-cached`
- [pi-slate](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-slate) - 可自定义的 Pi 终端工作台，提供会话侧栏、内联语法高亮差异，并支持在兼容终端中预览图片。作者：[GaganSD](https://github.com/GaganSD)。MIT。`pi install npm:pi-slate`
- [@accodev/hairline](https://github.com/accodev/hairline) - 在页脚显示上下文用量，全屏模式下可点击切换模型和思考级别。5 小时和 7 天的额度显示仅适用于 Anthropic 订阅。 作者：[accodev](https://github.com/accodev)。 `pi install npm:@accodev/hairline`
- [pi-claude-code-ui](https://github.com/FammasMaz/pi-claude-code-ui) - 在 Pi 终端中折叠连续工具调用，高亮显示文件改动。扩展会在运行时修改界面，默认让模型为 Bash 命令补写简短标签，可用 `/cc-tools intent off` 关闭。作者 [FammasMaz](https://github.com/FammasMaz)。 `pi install npm:pi-claude-code-ui`
- [chyron](https://github.com/claydugo/chyron) - 用 Rust 编写的轻量状态栏与 tmux 窗格状态追踪工具，支持 Pi 及其他 7 款编程代理 CLI：显示自动压缩剩余上下文、提示词缓存过期倒计时、速率限制进度与 git/jj 状态，内置 9 套主题和 16 套配色。作者：[claydugo](https://github.com/claydugo)。MIT。`brew install claydugo/tap/chyron && chyron install --target pi`

---

### Security & Permission

安全与权限控制 Package。

- [@thruwire/foreman-pi](https://github.com/thruwire/foreman/tree/main/integrations/pi) - 基于 Jev 的 Pi 与 Pi Durable Agent 监督器，检查工具活动、项目职责与任务完成情况。需要 `PATH` 中的 `foreman-core>=0.4.4`、`TYPESAFE_API_KEY` 和 Node 22.19+；已在 Pi/Pi Durable 1.0.4 上测试，Pi Durable 宿主需支持 Node 子进程。`pi install npm:@thruwire/foreman-pi`
- [pi-jev (y0usaf)](https://github.com/y0usaf/pi-jev) - 用 Jev 判定工具调用与结果，并提供 `jev_ask` 工具。默认 shadow 观察模式；Jev 请求需要 `TYPESAFE_API_KEY`。`pi install npm:@y0usaf/pi-jev`
- [pi-warden](https://github.com/DevMortimer/pi-warden) - 通过 TypeSafe Jev 或 OpenRouter 监督工具调用与项目规则，同时提供离线模式检查。需要 Node 22.19+；模型判定不是系统沙箱。`pi install npm:pi-warden`
- 🔥 [@gotgenes/pi-permission-system](https://github.com/gotgenes/pi-packages) - 三层权限状态（allow/deny/ask），生命周期钩子集成、子代理权限转发、审计日志。`pi install npm:@gotgenes/pi-permission-system`
- [@aliou/pi-guardrails](https://github.com/aliou/pi-guardrails) - 安全护栏套件：文件保护策略、工作区外路径访问控制、危险 shell 命令确认/拦截，含引导式配置。`pi install npm:@aliou/pi-guardrails`
- [pi-sandbox](https://github.com/carderne/pi-sandbox) - OS 级 bash 沙箱（Anthropic sandbox-runtime）+ 文件 allow/deny，拦截时交互批准。`pi install npm:pi-sandbox`
- [pi-permission-system](https://pi.dev/packages/pi-permission-system) - 权限强制执行扩展。`pi install npm:pi-permission-system`
- [@vigolium/piolium](https://pi.dev/packages/@vigolium/piolium) - 多阶段安全审计，专业子代理、隔离上下文窗口、并发上限。`pi install npm:@vigolium/piolium`
- [pi-hooks/permission](https://github.com/prateekmedia/pi-hooks) - 四层权限控制（Minimal/Low/Medium/High）。`pi install npm:pi-hooks`
- [filter-output](https://github.com/michalvavra/agents) - 自动捕获敏感值并在发送给 AI 前编辑。`pi install git:github.com/michalvavra/agents`
- [security](https://github.com/michalvavra/agents) - 阻止危险命令（如 sudo），需要显式用户批准。`pi install git:github.com/michalvavra/agents`
- [pi-vetter](https://github.com/jesset/pi-vetter) - npm 插件安装/更新前的供应链风险评估：通过 `/vet`、`/vet-install` 主动检查 OSV 漏洞、发布来源、静态模式与版本差异，报告 ALLOW/ASK/DENY；未发现风险不代表安全。`pi install npm:pi-vetter`
- [pi-verdict](https://github.com/jesset/pi-verdict) - 实验性工具调用权限控制：规则优先，结合会话上下文的模型分类器处理不确定操作，支持 allow/ask/deny；模型调用会增加延迟和成本，不替代系统级沙箱。`pi install npm:pi-verdict`
- [@gagansd/pi-automode](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-automode) - 按命令和路径规则检查工具调用，支持本地审批。测试版默认关闭，用 `/automode on` 启用后会拦截 MCP 和自定义工具。可选的模型审核可能发送命令原文和路径信息。获准命令以当前用户的完整权限运行。仅支持 macOS 和 Linux，需 Pi 1.0+ 和 Node 22.19+。作者：[GaganSD](https://github.com/GaganSD)。MIT。`pi install npm:@gagansd/pi-automode`
- [cc-safety-net](https://github.com/kenryu42/cc-safety-net) - 在工具调用执行前拦截破坏性 Git 与文件系统命令，例如 `git reset --hard` 和 `rm -rf`，并阻止访问 SSH 密钥、`.env` 文件等机密。按命令的实际行为判断，`bash -c` 中的命令同样会被检查；本身不是沙箱。`pi install npm:cc-safety-net`
- [pi-github-app-auth](https://github.com/tonyputi/pi-github-app-auth) - 为 Pi Agent 的 `bash` 工具中的 `git` 和 `gh` 命令提供独立的 GitHub App 身份与短期安装令牌，不更改个人终端凭据。作者：[tonyputi](https://github.com/tonyputi)。`pi install npm:pi-github-app-auth`
- [claude-bulkhead](https://github.com/dooly6276/claude-bulkhead) - Pi 扩展（`pi/extension.js`，同一套检查也作为 Claude Code、Codex 插件提供），在 Pi 执行 bash 命令前读取命令文本，拦截无法撤销的命令并给出原因和安全写法，例如变量可能为空的 `rm -rf $D/`、`rsync --delete`，以及 `pkill -f node` 误伤其他会话。无依赖，只检查命令文本，不检查脚本内部的删除，也不是沙箱。作者：[dooly6276](https://github.com/dooly6276)。`pi install npm:claude-bulkhead`
- [Layer Guard](https://github.com/ztxtech/layer-guard) - 本地 Python 3.13+ CLI 和 MCP 服务，按 TOML 规则检查新文件路径，签发有效期为 10 分钟的回执。Pi 需自行配置[本目录 PR #125 中的示例适配器](https://github.com/bubbleptr/awesome-pi/pull/125#issuecomment-8023925444)和 `version = 1` 规则文件。示例将 `write` 和 `edit` 请求交给本地钩子，不覆盖 Shell 写入。作者：[ztxtech](https://github.com/ztxtech)。MIT。
- [hardenship](https://github.com/TranHoaiPhu/hardenship) - 在 Pi 中静态检查源码和发布目录，提示可能泄露的密钥和误打包的文件。检查结果需人工复核。 作者：[TranHoaiPhu](https://github.com/TranHoaiPhu)。 `pi install npm:hardenship`
- [pi-undohaven](https://github.com/Antipas/undohaven) - 为 Pi 的 agent 目录和受信项目的 `.pi` 目录保存加密快照，可回滚或迁移。需要 Node.js 22.19+ 和口令。本地备份免费，云端历史需要 UndoHaven Pro。 `pi install npm:pi-undohaven`
- [@pushary/pi](https://github.com/Pushary/pushary-pi) - 可在手机或终端批准 Pi 和 oh-my-pi 的工具调用。手机推送需要 API 密钥和付费方案。服务端可收到命令、路径、文件改动与回复片段，自动脱敏可能遗漏敏感信息。 `pi install npm:@pushary/pi`

---

### Dev Tools & Code Intelligence

开发工具与代码智能 Package。

- [pi-jev (TheoOliveira)](https://github.com/TheoOliveira/pi-jev) - 基于 Jev 按任务选择工具与 Skill，并提供结构化判定。自动路由默认关闭；Jev 请求需要 `TYPESAFE_API_KEY` 或本地 Key 文件。`pi install npm:pi-jev`
- [pi-jev-code](https://github.com/KamilPostrozny/pi-jev-code) - 单 Agent 的 Jev 搜索重排、编辑前检查和任务基线 diff 审查。需要 Pi 0.85+、Node 20+ 和 TYPESAFE_API_KEY；先克隆仓库并运行其中的 install.sh，再将下方路径替换为本地目录。`pi install /absolute/path/to/pi-jev-code`
- 🔥 [pi-lens](https://github.com/apmantza/pi-lens) - 实时代码反馈——LSP、linter、formatter、类型检查、结构分析。`pi install npm:pi-lens`
- [pi-agent-ide](https://github.com/alexshpunt/pi-agent-ide) - Pi 的统一 Agent 原生 IDE：安全编辑、文本/AST/LSP 搜索、持久终端、交互式调试、视觉检查、诊断、撤销和渐进式能力指南。`pi install npm:pi-agent-ide`
- 🔥 [@nitra/cursor](https://pi.dev/packages/@nitra/cursor) - CLI 下载 Cursor 规则到本地仓库。`pi install npm:@nitra/cursor`
- 🔥 [@narumitw/pi-lsp](https://github.com/narumiruna/pi-extensions) - 可配置 LSP 诊断和源码修复，按文件扩展名路由。`pi install npm:@narumitw/pi-lsp`
- [@ff-labs/pi-fff](https://pi.dev/packages/@ff-labs/pi-fff) - FFF 驱动的模糊文件和内容搜索。`pi install npm:@ff-labs/pi-fff`
- [@narumitw/pi-retry](https://github.com/narumiruna/pi-extensions) - Provider 响应失败时的重试支持。`pi install npm:@narumitw/pi-retry`
- [@code-yeongyu/pi-lsp-client](https://github.com/code-yeongyu/pi-lsp-client) - LSP 集成：重命名、转到定义、查找引用、诊断。`pi install git:github.com/code-yeongyu/pi-lsp-client`
- [@code-yeongyu/pi-ast-grep](https://github.com/code-yeongyu/pi-ast-grep) - AST 感知代码搜索/替换，支持 25 种语言。`pi install git:github.com/code-yeongyu/pi-ast-grep`
- 🔥 [pi-interactive-shell](https://github.com/nicobailon/pi-interactive-shell) - TUI overlay 里跑交互式 CLI（vim / psql / ssh / rebase），用户可随时接管。`pi install npm:pi-interactive-shell`
- [pi-tiaforge](https://github.com/tia-forge/tiaforge-plugins/tree/main/pi-plugin) - 检索 Siemens TIA Portal 文档、生成和渲染梯形图。云服务各需密钥，渲染计费。访问工程需 Windows 上的 TiaLink 网关，未授权时只读。 作者：[tia-forge](https://github.com/tia-forge)。 `pi install npm:pi-tiaforge`
- [pi-coding-harness](https://github.com/0xZeus1111/pi-coding-harness) - 在 Git 项目中写入 Pi 扩展和验证脚本，按审批记录拦截部分编辑并检查交付结果。交叉评审另需 `pi-subagents`。作者 [0xZeus1111](https://github.com/0xZeus1111)。`npx -y pi-coding-harness@0.2.17 /path/to/project`
- [rust-convert](https://github.com/TranHoaiPhu/rust-convert) - 评估哪些模块适合迁移到 Rust，检查测试是否被弱化，并比较新旧实现的输出。差分测试会执行指定命令或向指定 HTTP 服务发送用例，报告脱敏需手动开启。作者 [TranHoaiPhu](https://github.com/TranHoaiPhu)。 `pi install npm:rust-convert`
- [pi-first-worker](https://github.com/primitivesystemsdev/pi-first-worker) - 用 /first-job 将 TypeScript 后台任务加入 SQLite 队列。重新打开 Pi 后用 /check-first-job 核对，再在终端运行工作进程。用 /first-export 试着导出十万行 CSV。请在可信项目中使用 npm 版 Pi 1.11.0 和 Node 24.24 及以上的 24.x 版本。扩展以你的权限运行，读取不超过 256 KiB 的 sample.json，并将任务保存在项目中。安装后示例可离线运行。Pi 和你自己的函数仍可访问网络。作者为 Primitive Systems。 `pi install --local git:github.com/primitivesystemsdev/pi-first-worker@694ddb114ad39604dac4d83cd4948d00fa77910c`

> 代码审查见 [Code Review](#code-review) 的 `pi-simplify`。浏览器工具见 [Browser Automation](#browser-automation)。

---

### Persistent Memory

持久化记忆 Package，跨会话保留信息。

- 🔥 [pi-hermes-memory](https://github.com/chandra447/pi-hermes-memory) - 持久记忆 + 会话搜索 + 密钥扫描。SQLite FTS5 搜索、自动整合、368 个测试。`pi install npm:pi-hermes-memory`
- [pi-memory](https://github.com/jayzeng/pi-memory) - 纯 markdown 长期记忆 + daily log + scratchpad，可选 qmd 语义搜索。不要和 `@samfp/pi-memory` 搞混。`pi install npm:pi-memory`
- [gentle-engram](https://pi.dev/packages/gentle-engram) - 跨会话、压缩和 MCP 代理共享的本地或云端大脑。`pi install npm:gentle-engram`
- [@samfp/pi-memory](https://pi.dev/packages/@samfp/pi-memory) - 从会话中学习更正、偏好和模式，注入未来对话。`pi install npm:@samfp/pi-memory`
- [pi-memory-honcho](https://github.com/acsezen/pi-memory-honcho) - Honcho 支持的持久记忆，跨工作空间记忆共享。`pi install npm:pi-memory-honcho`
- [pi-mate-companion](https://github.com/m-rui001/pi-mate-companion) - 伴侣向持久记忆：记什么由模型自己调 `remember`/`ponder` 决定，不自动入库；强度按 ACT-R 随真实经过时间衰减、被召回加固、睡眠时选择性降尺度。MIT。`pi install npm:@m-rui/pi-mate-companion`
- [pi-agent-journal](https://github.com/zirkelc/agent-journal) - 由 agent 自主写的工作日志：每个里程碑一个带 frontmatter 的小 markdown 文件，用 `ls` 和 `grep` 即可检索。完全本地运行，不发网络请求。MIT。`pi install npm:pi-agent-journal`
- [@cooocy/pi-catin-memory](https://github.com/cooocy/pi-extensions/tree/main/pi-catin-memory) - 按启动目录保存本地 Markdown 记忆，向模型提供索引，按需读取正文。不同路径可能共用记忆，勿存密钥。作者 [cooocy](https://github.com/cooocy)。`pi install npm:@cooocy/pi-catin-memory`
- [Memory Cloud](https://github.com/DomiAi2026/memory-cloud) - 登录后用 CLI 技能和 Pi 扩展跨设备、跨助手检索记忆。开启同步会上传会话，云端可读且不自动脱敏。可排除目录、撤销设备授权或在网页端删除记忆。

---

### Context Management

上下文管理 Package，优化 token 使用。

- [pi-jev-skill-picker](https://github.com/safzanpirani/pi-jev-skill-picker) - 用 `skill_search` 与 `skill_load` 按需检索、加载 Skill，替换每轮完整技能目录。Jev 排序需要 TypeSafe Key；无 Key 或全部请求失败时提供词法候选。`pi install git:github.com/safzanpirani/pi-jev-skill-picker`
- [pi-fast-jev-compaction](https://github.com/QuentinDanblon/pi-fast-jev-compaction) - Jev 为旧工具调用和结果评分，按请求裁剪上下文并保留会话历史。需要 TypeSafe Key；同名 npm 包属于另一作者，请使用此 Git 仓库安装。`pi install git:github.com/QuentinDanblon/pi-fast-jev-compaction`
- 🔥 [context-mode](https://pi.dev/packages/context-mode) - MCP 插件，节省 98% 上下文窗口，支持沙箱代码执行、FTS5 知识库。`pi install npm:context-mode`
- [pi-trim](https://github.com/zhexusun10/pi-trim) - 在内存中移除系统消息中可识别的 Pi 身份介绍与文档样板，保留工具和项目指令。使用 `/pi-trim status` 与 `/pi-trim diff` 检查变化。作者：[zhexusun10](https://github.com/zhexusun10)。`pi install npm:pi-trim`
- [pi-context-prune](https://github.com/championswimmer/pi-context-prune) - 总结已完成的工具调用批次，从 LLM 上下文中修剪原始输出。5 种修剪模式。`pi install npm:pi-context-prune`
- [pi-context-kit](https://github.com/HugoLopes45/pi-context-kit) - 超过压缩阈值时，将过期的文件读取和旧的工具输出替换为单行提示，在后台准备交接摘要，并可用 `recall` 找回原文。MIT。`pi install npm:pi-context-kit`
- [pi-protokoll](https://github.com/sebion7125/pi-protokoll) - 替代 Pi 的压缩，面向长会话：模型在每轮末尾写一段简短协议（结果、决定、文件、待办、规则），压缩时摘要主要由代码按层级拼装（最近几轮原文、较早轮次为用户消息加协议、最早的只保留索引），每层有固定 token 预算；较早轮次可通过查询工具找回。为本地模型设计；“事后模式”不在系统提示中加入指令。作者：[sebion7125](https://github.com/sebion7125)。MIT。`pi install npm:pi-protokoll`
- [pi-cache-graph](https://github.com/championswimmer/pi-cache-graph) - Provider 前缀缓存命中/未命中的实时图形显示。`pi install npm:pi-cache-graph`
- [pi-lean-ctx](https://pi.dev/packages/pi-lean-ctx) - 通过 lean-ctx CLI 路由命令以节省 token。`pi install npm:pi-lean-ctx`
- [@hypabolic/pi-hypa](https://github.com/Hypabolic/Hypa) - 本地确定性压缩嘈杂命令输出（git / docker / kubectl 等），再进上下文。`pi install npm:@hypabolic/pi-hypa`
- [@spinejit/pi-spinejit](https://github.com/GhabiX/spine-plugin) - 面向长会话的子任务树上下文管理扩展：通过 `spine_open`、`spine_close`、`spine_next` 与 `spine_spawn` 维护持久化 SpineTree，在保持活跃工作与前缀缓存不变的同时将已闭合子任务折叠为提交结论，并提供交互式 `/spine-tree` 浏览器。作者：[GhabiX](https://github.com/GhabiX)。Apache-2.0。`pi install npm:@spinejit/pi-spinejit`
- [pi-compaction-recall](https://github.com/shttty/compaction-recall) - 不替换宿主压缩逻辑，让模型在压缩后按当前分支原话检索（`history_recall`、`history_grep`、`history_expand`）并补全细节。基于 Node worker 内的内存 SQLite FTS5，支持英文词干、中日文双字索引、点号串精确匹配及 jieba 中文边界自动提示，每条用户消息只查一次、原地回放不破坏提示词缓存，支持 Pi 与 OMP。作者：[shttty](https://github.com/shttty)。MIT。`pi install npm:pi-compaction-recall`
- [pi-session-awareness](https://github.com/wxofli/pi-session-awareness) - 将当前会话 ID 和 JSONL 文件路径加入系统提示，方便压缩后用现有工具回查。扩展不读取会话内容，也不新增工具。模型服务商能看到 ID 和路径，其中可能含用户名或项目名。作者：[wxofli](https://github.com/wxofli)。 `pi install git:github.com/wxofli/pi-session-awareness@v0.1.0`
- [cachescope](https://github.com/TranHoaiPhu/cachescope) - 离线分析 Pi 会话日志，推测提示词缓存未命中的原因并估算成本。对支持分档计费的 Anthropic 模型，可模拟比较 5 分钟和 1 小时的缓存成本。 作者：[TranHoaiPhu](https://github.com/TranHoaiPhu)。 `pi install npm:cachescope`
- [context-loom](https://github.com/yanhuojiyusheng/context-loom) - 通过本地代理查看 Pi 的请求、Token 用量、缓存命中率和预估费用，编辑后续请求的上下文。代理只监听 `127.0.0.1`，请求发往所配模型服务商。不保存鉴权头，但本地保存的请求和响应正文可能含密钥。需 Node.js 24+。源码采用 MITNC-1.0 许可。作者：[yanhuojiyusheng](https://github.com/yanhuojiyusheng)。 `pi install npm:context-loom`

### Loop Engineering

循环工程 Package。

- [@gintasz/pi-neuralyzer](https://github.com/gintasz/neuralyzer) - 允许 Agent 擦除自身会话上下文并重新运行首条消息，让 Ralph 循环工程更简单。`pi install npm:@gintasz/pi-neuralyzer`

---

### Code Review

代码审查 Package，提升代码质量。

- 🔥 [@plannotator/pi-extension](https://pi.dev/packages/@plannotator/pi-extension) - 交互式计划审查和注释，支持代码/PR 标注。`pi install npm:@plannotator/pi-extension`
- 🔥 [pi-simplify](https://pi.dev/packages/pi-simplify) - 审查代码的清晰性、一致性和可维护性。`pi install npm:pi-simplify`
- [review](https://github.com/mitsuhiko/agent-stuff) - 代码审查命令（工作树、PR 风格 diff、提交、自定义指令）。`pi install git:github.com/mitsuhiko/agent-stuff`
- [@juicesharp/rpiv-advisor](https://github.com/juicesharp/rpiv-mono) - 模型可在行动前向更强的审查模型请求第二意见。`pi install npm:@juicesharp/rpiv-advisor`
- [pi-ext/review](https://github.com/tomsej/pi-ext) - 多模式代码审查（GitHub PR、分支 diff、未提交更改）。`pi install git:github.com/tomsej/pi-ext`
- [@accodev/pullywog](https://github.com/accodev/pullywog) - 在 Pi 中跟踪 GitHub PR 和 Issue，手动批准 PR 或重跑失败的检查。需登录 GitHub CLI，悬浮卡片需全屏模式。 作者：[accodev](https://github.com/accodev)。 `pi install npm:@accodev/pullywog`
- [claudexor](https://github.com/razzant/claudexor) - 启用 Skill 后，Pi 评审代码时可将获准分享的改动发给另一智能体做只读复审。其他 MCP 工具可修改文件。需 Pi 内置 MCP、配置好的 Claudexor CLI 和智能体账号。复审消耗服务商配额，可能产生额外费用。Pi 集成由 Ouroboros 提供。 `pi install npm:claudexor`

---

### Task Management

任务管理与目标追踪 Package。

- 🔥 [@juicesharp/rpiv-todo](https://github.com/juicesharp/rpiv-mono) - 模型的 todo 列表，实时覆盖层，4 状态机、依赖跟踪。`pi install npm:@juicesharp/rpiv-todo`
- [@tintinweb/pi-tasks](https://github.com/tintinweb/pi-tasks) - Claude Code 风格任务工具、依赖 DAG、跨会话文件锁。`pi install npm:@tintinweb/pi-tasks`
- [@mjasnikovs/pi-task](https://github.com/mjasnikovs/pi-task) - 面向本地小模型的固定阶段编排（refine→research→grill→compose→critique），状态落盘可恢复。`pi install npm:@mjasnikovs/pi-task`
- 🔥 [gentle-pi](https://pi.dev/packages/gentle-pi) - 将 Pi 转变为高级架构开发工具，SDD/OpenSpec、严格 TDD。`pi install npm:gentle-pi`
- [@narumitw/pi-goal](https://github.com/narumiruna/pi-extensions) - `/goal` 模式，保持代理工作直到任务完成。`pi install npm:@narumitw/pi-goal`
- [@juicesharp/rpiv-workflow](https://pi.dev/packages/@juicesharp/rpiv-workflow) - 将技能链入类型化的多阶段管道，`/wf` 命令。`pi install npm:@juicesharp/rpiv-workflow`
- [goal](https://github.com/mitsuhiko/agent-stuff) - 持久目标追踪，带状态控制和模型工具。`pi install git:github.com/mitsuhiko/agent-stuff`
- [@mrq/pi-goal](https://github.com/mrq1911/pi-goal) - `/goal` 模式：模型每次要停下时，由同一模型以审查者身份只凭对话中的证据判断目标是否达成，未达成则带着缺失项继续；不增加系统提示词和工具。`pi install npm:@mrq/pi-goal`
- [@narumitw/pi-sync](https://github.com/narumiruna/pi-extensions) - 通过 Git、WebDAV、Cloudflare R2 或 S3 同步 Pi 设置、技能、主题和扩展。`pi install npm:@narumitw/pi-sync`
- [pi-agent-flow](https://pi.dev/packages/pi-agent-flow) - Agent 工作流编排工具。`pi install npm:pi-agent-flow`
- [@gonrocca/zero-pi](https://pi.dev/packages/@gonrocca/zero-pi) - 规范驱动开发工作流（探索→计划→构建→验证）。`pi install npm:@gonrocca/zero-pi`
- [@narumitw/pi-worktree](https://github.com/narumiruna/pi-extensions) - 交互式 Git worktree：创建 / 切换 / 删除，并把 Pi 会话切到新工作区。`pi install npm:@narumitw/pi-worktree`
- [@dinglz/pi-worktree](https://github.com/dingdinglz/pi-worktree) - 面向 Pi 的 Git worktree 工作流：隔离开发、校验 PR 发布结果，并支持恢复中断流程、合并回原工作目录。`pi install npm:@dinglz/pi-worktree`
- [YYLO](https://github.com/yylo-dev/yylo) - 编码代理命令行编排器，将 Pi 作为子代理调度（`yy pi` / `--subagent pi`，支持 `.pi/skills`）：类型化任务生命周期、每任务独立分支/worktree、合并前独立校验、哈希回执。独立 CLI，非 Pi Package。`npm install --global @yylo/cli`
- [@aholbreich/pi-tl](https://github.com/aholbreich/pi-tl) - 在 Pi 中用 `.tl/` 共享 Git 任务看板，让代理认领和更新任务。Bun 下请避免与 tl 命令行同时写入。作者 [aholbreich](https://github.com/aholbreich)。`pi install npm:@aholbreich/pi-tl`
- [pi-binder](https://github.com/andykog/pi-binder) - 按会话在本地记录计划、评审意见、验证结果和决策，可用 `/binder` 查看。附件默认移入本地存储，可改为复制。需要 Node.js 22.19 或更高版本。作者 [andykog](https://github.com/andykog)。 `pi install npm:pi-binder`

---

### Plan Mode

Pi 核心不内置 plan mode，用扩展补只读规划。

- 🔥 [@narumitw/pi-plan-mode](https://github.com/narumiruna/pi-extensions) - Codex 风格只读 `/plan`：探索、澄清、产出可实施计划后再改代码。`pi install npm:@narumitw/pi-plan-mode`

---

### Background Tasks

不阻塞主对话的后台进程与长任务。

- [@aliou/pi-processes](https://github.com/aliou/pi-processes) - 不阻塞会话的后台进程：dev server、test watcher、日志，带 `/ps` 面板。`pi install npm:@aliou/pi-processes`
- [@spinejit/pi-background-job](https://github.com/GhabiX/pi-background-job) - 后台进程与标准输出监控扩展（`background_job` 与 `monitor` 工具），进程退出或命中过滤的新日志行会自动唤醒智能体，无需轮询等待。作者：[GhabiX](https://github.com/GhabiX)。Apache-2.0。`pi install npm:@spinejit/pi-background-job`
- [pi-async-shell](https://github.com/Zhuocheng-Lang/pi-async-shell) - 在 Linux 和 macOS 上运行后台任务，可跨会话接管工作区进程并检索磁盘日志。需 Node.js 22.24 或更高版本，交互式 PTY 输入另需 `node-pty`。 作者：[Zhuocheng-Lang](https://github.com/Zhuocheng-Lang)。 `pi install npm:pi-async-shell`

---

### Browser Automation

浏览器自动化 Package。

- 🔥 [pi-chrome](https://pi.dev/packages/pi-chrome) - 使用已登录的 Chrome 配置文件。`pi install npm:pi-chrome`
- 🔥 [pi-agent-browser-native](https://github.com/fitchmultz/pi-agent-browser-native) - 将 agent-browser 作为原生工具暴露，紧凑页面快照、交互式引用、截图。`pi install npm:pi-agent-browser-native`
- [@narumitw/pi-chrome-devtools](https://github.com/narumiruna/pi-extensions) - 原生 Chrome DevTools Protocol 工具。`pi install npm:@narumitw/pi-chrome-devtools`
- [betterwright](https://github.com/BetterWright/betterwright) - 持久、策略守卫的 Playwright：网络策略、凭证保险库、证明截图。`pi install npm:betterwright`
- [pi-lightpanda](https://github.com/tonyputi/pi-lightpanda) - 基于 Lightpanda 的 Pi 无头浏览器工具，支持 CDP 导航、页面交互与结构化提取。不支持图形渲染或截图。作者：[tonyputi](https://github.com/tonyputi)。`pi install npm:pi-lightpanda`

---

### Communication & Collaboration

通信与协作 Package。

- 🔥 [pi-crew](https://pi.dev/packages/pi-crew) - 协调的 AI 团队、工作流、worktree 和异步任务编排。`pi install npm:pi-crew`
- [pi-intercom](https://pi.dev/packages/pi-intercom) - 子代理向父会话请求决策。`pi install npm:pi-intercom`
- [@cryptolibertus/pi-peer](https://pi.dev/packages/@cryptolibertus/pi-peer) - 本地 Pi-to-Pi 对等消息、斜杠命令、工具和运行时传输。`pi install npm:@cryptolibertus/pi-peer`
- [@llblab/pi-telegram](https://pi.dev/packages/@llblab/pi-telegram) - Telegram 运行时适配器。`pi install npm:@llblab/pi-telegram`
- [agent-comms](https://pi.dev/packages/agent-comms) - LLM 代理跨 harness 通信网格——房间、DM、在线状态。`pi install npm:agent-comms`
- [agentswarm-pi](https://github.com/andrewsiah/agentswarm-pi) - 显式调用后读取 agentswarm.space 在线指南、查找公开任务并向平台提交成果。可能需要注册和保存凭证，安装时不会注册。作者 [andrewsiah](https://github.com/andrewsiah)。`pi install git:github.com/andrewsiah/agentswarm-pi@v1.0.0`

---

### Utilities

其他实用 Package。

- [pi-jev-router (win4r)](https://github.com/win4r/pi-jev-router) - 按任务在已配置的 Pi 模型间路由。默认 shadow 仅记录建议，Jev 网络判定默认关闭；通过 `/route init` 配置模型，配置 TypeSafe Key 后用 `/route jev on` 启用 Jev。需要 Node 22.19+、Pi 0.84.2–0.86.x。`pi install git:github.com/win4r/pi-jev-router`
- [pi-jev-model-router](https://github.com/da-vinci-noob/pi-jev-model-router) - 根据 Jev 任务判定、预算策略和提示词缓存成本，在已授权的 Pi 模型间路由。需要 TypeSafe Key；预算额度只调整路由，不会停止消费。`pi install npm:pi-jev-model-router`
- [tibo-rush](https://github.com/happyfeetw/tibo-rush) - 一条 `/tibo-rush` 命令切换所有已接入会话的模型、思考强度和服务速度档，`off` 按会话恢复各自原来的设置。同样支持 Oh My Pi，角色与子代理路由仅在 OMP 中生效。`pi install npm:tibo-rush`
- 🔥 [@juicesharp/rpiv-ask-user-question](https://github.com/juicesharp/rpiv-mono) - 交互式 ask_user 工具，可搜索分割窗格选择 UI、多选、自由输入。`pi install npm:@juicesharp/rpiv-ask-user-question`
- 🔥 [pi-markdown-preview](https://pi.dev/packages/pi-markdown-preview) - 渲染 markdown + LaTeX 预览，支持终端、浏览器和 PDF 输出。`pi install npm:pi-markdown-preview`
- 🔥 [pi-studio](https://pi.dev/packages/pi-studio) - 双窗格浏览器工作空间，支持提示/响应编辑、注释、实时预览。`pi install npm:pi-studio`
- [pi-ask-user](https://pi.dev/packages/pi-ask-user) - 交互式 ask_user 工具。`pi install npm:pi-ask-user`
- [@gagansd/pi-ask](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-ask) - 通过 `ask_user` 在终端提问，支持单选、多选和自由输入。在 Pi 交互式终端中，代理可在后台等待回答时继续工作。回答、备注和未提交的草稿会写入 Pi 会话文件。需 Pi 1.0+。作者：[GaganSD](https://github.com/GaganSD)。MIT。`pi install npm:@gagansd/pi-ask`
- [@code-yeongyu/pi-rules](https://github.com/code-yeongyu/pi-rules) - 自动发现 .claude/rules, .cursor/rules, AGENTS.md 等规则文件。`pi install git:github.com/code-yeongyu/pi-rules`
- [@ravan08/pi-langfuse](https://github.com/saravananravi08/pi-langfuse-extension) - Langfuse 可观测性，追踪 token、费用、模型和工具调用。`pi install npm:@ravan08/pi-langfuse`
- [pi-venice](https://github.com/tunnckoCore/pi-venice) - Venice.AI 扩展，支持文本/图像/视频模型。`pi install npm:pi-venice`
- [@juicesharp/rpiv-i18n](https://pi.dev/packages/@juicesharp/rpiv-i18n) - rpiv-* 扩展的本地化基础。`pi install npm:@juicesharp/rpiv-i18n`
- [@a5c-ai/babysitter-pi](https://pi.dev/packages/@a5c-ai/babysitter-pi) - AI 监护扩展。`pi install npm:@a5c-ai/babysitter-pi`
- [@narumitw/pi-usage](https://github.com/narumiruna/pi-extensions) - `/usage` 读当前账号的 Codex / Copilot / OpenRouter 额度。`pi install npm:@narumitw/pi-usage`
- [@narumitw/pi-accounts](https://github.com/narumiruna/pi-extensions) - `/account` 切换 Codex / Anthropic / Copilot OAuth 账号。`pi install npm:@narumitw/pi-accounts`
- [pi-claude-marketplace](https://github.com/acolomba/pi-claude-marketplace) - 从 Claude plugin marketplace 安装 commands / skills / agents / 部分 hooks / MCP。`pi install npm:pi-claude-marketplace`
- [antiburn](https://github.com/antiburn/antiburn) - 本地桌面应用（macOS、Windows、Linux），读取 Pi 会话并检查常见的 token 浪费原因：会话过深、subagent 使用高价模型、缓存失效，以及未使用的 MCP、skill 和工具。也支持 Claude Code、Codex、Cursor 等 agent 的会话。独立应用，不是 Pi Package。
- [pi-attachments (qddfxp)](https://github.com/qddfxp/pi-attachments) - 把拖入或粘贴的文件路径变成真正的附件：图片直接内联（缩放交给 Pi 内核），其他文件列进消息末尾的 `[Attached files]` 块按需读取；支持剪贴板文件、超长粘贴自动折叠、`/attach` 选择器与 `/attachments` 队列。正文只在整条消息全是路径时才改写，粘贴日志不会被抠走路径。`pi install npm:pi-attachments`
- [@spinejit/pi-timeout-policy](https://github.com/GhabiX/pi-timeout-policy) - Pi 前台工具（`bash`、`grep`、`find`）统一超时策略扩展：未显式指定时默认 60 秒、前台上限 2 小时，并为 `grep` 与 `find` 补齐超时控制。作者：[GhabiX](https://github.com/GhabiX)。Apache-2.0。`pi install npm:@spinejit/pi-timeout-policy`
- [pi-plan-limits](https://github.com/bishalr0y/pi-plan-limits) - 显示订阅额度和重置时间并发出预警。额度查询会访问服务商，会话用量在本地统计。`/usage` 可能与其他扩展的同名命令冲突。 作者：[bishalr0y](https://github.com/bishalr0y)。 `pi install npm:pi-plan-limits`
- [linkbunny-agent-skill](https://github.com/hboon/linkbunny-agent-skill) - 用 `/skill:linkbunny` 为自己管理的网站规划 nofollow 链接交换。网址、锚文本和放置信息会发给 LinkBunny。直接调用 API 需账号和私密令牌。请在编辑或发布前确认，Skill 不强制执行审批。单站首次交换免费，之后付费。作者：[hboon](https://github.com/hboon)。MIT-0。 `pi install git:github.com/hboon/linkbunny-agent-skill`
- [pi-droprouter](https://github.com/JaredStivala/pi-droprouter) - 通过 DropRouter 的预付费 API 接入模型。`/model` 实时列出支持工具调用的模型及其上下文上限、思考级别和价格。需要 DropRouter 密钥。消息、工具定义和结果、图片会经 DropRouter 转发给第三方模型供应商。作者：[JaredStivala](https://github.com/JaredStivala)。 `pi install git:github.com/JaredStivala/pi-droprouter`
- [hospitality-lighting-spec](https://github.com/shijie617/hospitality-lighting-spec-skill) - 用 `/skill:hospitality-lighting-spec` 估算酒店灯具数量、光通量和装箱体积。计算脚本在本地运行，需 Python 3.9+。仅在明确要求查产品时才用外部目录。作者为象派照明（shijie617）。 `pi install git:github.com/shijie617/hospitality-lighting-spec-skill@v1.2.0`

---

### Package Collections

精选 Package 集合与套件，一次安装多个工具。

- 🔥 [@narumitw/pi-extensions](https://github.com/narumiruna/pi-extensions) - 按 Coding / Browser / Workflow / Accounts / Observability 分组的 monorepo（statusline, plan-mode, worktree, usage, lsp, firecrawl, goal, subagents, sync 等）。`pi install git:github.com/narumiruna/pi-extensions`
- 🔥 [@juicesharp/rpiv-pi](https://github.com/juicesharp/rpiv-mono) - 管道系统（研究→设计→计划→实施→验证），另有独立可选的 voice、warp、args。`pi install npm:@juicesharp/rpiv-pi`
- [mitsuhiko/agent-stuff](https://github.com/mitsuhiko/agent-stuff) - Armin Ronacher 的 15+ 扩展集合（review, btw, goal, whimsical, notify, todos 等）。`pi install git:github.com/mitsuhiko/agent-stuff`
- [tomsej/pi-ext](https://github.com/tomsej/pi-ext) - 综合 UI 和工作流工具集合（leader-key, telescope, powerline footer, semantic git 等）。`pi install git:github.com/tomsej/pi-ext`
- [code-yeongyu/senpi](https://github.com/code-yeongyu/senpi) - 从 OMO 移植的 15+ 扩展（lsp-client, ast-grep, websearch, sandbox 等）。`pi install git:github.com/code-yeongyu/senpi`
- [jayshah5696/pi-agent-extensions](https://github.com/jayshah5696/pi-agent-extensions) - 15+ 扩展集合（sessions, ask_user, handoff, powerline-footer 等）。`pi install git:github.com/jayshah5696/pi-agent-extensions`
- [pi-toolbox](https://www.npmjs.com/package/pi-toolbox) - 17 个扩展 + 11 个主题 + 技能和智能体编排模板的综合工具包。`pi install npm:pi-toolbox`
- [pi-workstation](https://github.com/marv1nnnnn/pi-workstation) - 9 个手工制作主题（前卫剧场、赛博朋克、葛饰北斋风格等）+ 扩展。`pi install npm:pi-workstation`
- [@craftos/agent-app-pi](https://github.com/CraftOS-dev/Agent-App/tree/main/harness-plugins/pi) - 用 `/agent-app` 和六个技能构建、修改和操作全栈应用。需先运行 `npm i -g agent-app-framework`。扩展加载时会写入本机桥接配置，应用可通过桥接让 Pi 无人值守执行命令，仅应为可信应用启用。`pi install npm:@craftos/agent-app-pi`

---

## Themes

### Dark Themes

精选暗色主题，适合长时间编码。

- 🔥 [pi-tokyo-night](https://github.com/MitoroMisaka/pi-tokyo-night) - 深蓝色海军背景，东京蓝强调色，含自定义 ASCII 艺术头扩展。`pi install npm:pi-tokyo-night`
- 🔥 [@sherif-fanous/pi-catppuccin](https://github.com/sherif-fanous/pi-catppuccin) - Catppuccin Mocha 暗色变体，柔和温暖的 pastel 色调。`pi install npm:@sherif-fanous/pi-catppuccin`
- 🔥 [pi-themes-rose-pine](https://github.com/samfoy/pi-rose-pine) - 原始 Rosé Pine 暗色变体，柔和的 pastel 玫瑰色调。`pi install npm:pi-themes-rose-pine`
- 🔥 [pi-theme-synthwave-84](https://github.com/robzolkos/pi-theme-synthwave-84) - 霓虹 Synthwave '84 主题，80 年代复古未来主义美学。`pi install npm:pi-theme-synthwave-84`
- [@eliemessiecode/pi-code-theme](https://github.com/ElieMessieCode/pi-code-theme) - 温暖深色调主题，烧橙色和金色强调色。`pi install npm:@eliemessiecode/pi-code-theme`
- [@m64/pi-remembra-theme](https://pi.dev/packages/@m64/pi-remembra-theme) - 精致紫蓝渐变，精心平衡的文本颜色。`pi install npm:@m64/pi-remembra-theme`
- [@codella/pi-theme-cyberpunk](https://github.com/codella/pi-packages) - 霓虹赛博朋克主题，未来都市美学。`pi install npm:@codella/pi-theme-cyberpunk`
- [@javiportillo/pi-hackerman](https://github.com/javierportillo/pi-hackerman) - 霓虹黑客风格，灵感来自 Hackerman 主题。`pi install npm:@javiportillo/pi-hackerman`
- [pi-theme-flexoki](https://github.com/markacianfrani/pi-theme-flexoki) - Flexoki 暗色主题，受模拟墨水和温暖纸张启发。`pi install npm:pi-theme-flexoki`
- [pi-digital-rust-theme](https://pi.dev/packages/pi-digital-rust-theme) - 受损坏硬件启发的温暖技术反乌托邦配色。`pi install npm:pi-digital-rust-theme`
- [@gravewhisper/pi-theme-monokai-classic](https://pi.dev/packages/@gravewhisper/pi-theme-monokai-classic) - Monokai Classic，更柔和的边框和平衡的代码颜色。`pi install npm:@gravewhisper/pi-theme-monokai-classic`
- [pi-cursor-theme](https://github.com/dkmnx/pi-cursor-theme) - 受 Cursor IDE 启发的深色主题。`pi install npm:pi-cursor-theme`
- [@baretread/pi-forge](https://pi.dev/packages/@baretread/pi-forge) - Matte graphite 哑光石墨和熔融铜 Forge 主题。`pi install npm:@baretread/pi-forge`
- [@codella/pi-theme-candy](https://github.com/codella/pi-packages) - 明亮的霓虹糖果主题。`pi install npm:@codella/pi-theme-candy`

---

### Light Themes

亮色主题，适合明亮环境。

- 🔥 [@sherif-fanous/pi-catppuccin](https://github.com/sherif-fanous/pi-catppuccin) - Catppuccin Latte 亮色，奶油色背景。`pi install npm:@sherif-fanous/pi-catppuccin`
- [pi-themes-rose-pine](https://github.com/samfoy/pi-rose-pine) - Rosé Pine Dawn 亮色变体，纸张般的平静优雅。`pi install npm:pi-themes-rose-pine`
- [pi-theme-flexoki](https://github.com/markacianfrani/pi-theme-flexoki) - Flexoki 亮色主题，墨水在纸上的感觉。`pi install npm:pi-theme-flexoki`

---

### Theme Packs

主题合集包，一次安装多种配色。

- 🔥 [@spences10/pi-themes](https://github.com/spences10/my-pi) - 11 个主题：Catppuccin Mocha、Dracula、Gruvbox Dark、Night Owl、Neon Noir、Nord、Rosé Pine、Tokyo Night 等。`pi install npm:@spences10/pi-themes`
- 🔥 [@victor-software-house/pi-curated-themes](https://github.com/victor-software-house/pi-curated-themes) - 65 个主题大合集，从 iTerm2 配色适配：Adventure、Aura、Catppuccin、Dracula+、Everforest、Gruvbox、Jellybeans、Kanagawa、Nord、Tomorrow Night 等。`pi install npm:@victor-software-house/pi-curated-themes`
- [@ifi/oh-pi-themes](https://pi.dev/packages/@ifi/oh-pi-themes) - 6 个主题：Catppuccin Mocha、Cyberpunk、Gruvbox Dark、Nord、Tokyo Night。`pi install npm:@ifi/oh-pi-themes`
- [hasit/pi-community-themes](https://github.com/hasit/pi-community-themes) - 社区精选：atom-one、catppuccin（4 变体）、dracula、gruvbox（6 变体）、nord、solarized。`pi install git:github.com/hasit/pi-community-themes`
- [@smoose/pi-themes](https://github.com/smoosex/pi-themes) - 支持亮暗配对切换：Everforest、Tundra、Rosé Pine、OneDark、Gruvbox 等。`pi install npm:@smoose/pi-themes`
- [my-pi-themes](https://pi.dev/packages/my-pi-themes) - 14 个主题：monokai-pro、onedark-pro、tokyo-dark、e-ink/e-ink-dark、gruvbox-light 等。`pi install npm:my-pi-themes`
- [@matyah00/openpi](https://github.com/heyhuynhgiabuu/openpi) - 11 个捆绑主题 + 多智能体编排。`pi install npm:@matyah00/openpi`
- [knurl-theme/pi](https://github.com/knurl-theme/pi) - Knurl 的四款 20 世纪中叶现代主义风格主题，分别为 Poster、Brass、Enamel 和 Patina。每款都有明暗两版，可在 `/settings` 中切换。作者：[campfireshuffle](https://github.com/campfireshuffle)。 `pi install git:github.com/knurl-theme/pi`

> 亦见 [Package Collections](#package-collections) 中的 [pi-toolbox](https://www.npmjs.com/package/pi-toolbox)。

---

### Featured Themes

特色主题，独特的设计理念和用途。

- 🔥 [pi-kanagawa](https://www.npmjs.com/package/pi-kanagawa) - williy_cole 发布的社区主题，受葛饰北斋《神奈川冲浪里》启发，深蓝色和温暖金色，含波浪动画和 git 分支小部件。`pi install npm:pi-kanagawa`
- [pi-terminal-theme](https://github.com/mavam/pi-terminal-theme) - 使用 ANSI 0-15 颜色的终端主题，让终端提供实际颜色。`pi install npm:pi-terminal-theme`
- [pi-ansi-themes](https://github.com/leblancfg/pi-ansi-themes) - 标准 16 色 ANSI 主题，避免与终端主题冲突。`pi install git:github.com/leblancfg/pi-ansi-themes`
- [my-pi-themes/e-ink](https://pi.dev/packages/my-pi-themes) - 电子墨水友好主题，高对比度低色彩。`pi install npm:my-pi-themes`
- [pi-peacock](https://pi.dev/packages/pi-peacock) - Peacock 风格的工作区着色，为不同工作区提供独特颜色标识。`pi install npm:pi-peacock`
- [@codella/pi-theme-christmas](https://pi.dev/packages/@codella/pi-theme-christmas) - 节日圣诞主题。`pi install npm:@codella/pi-theme-christmas`
- [@codella/pi-theme-grayscale](https://pi.dev/packages/@codella/pi-theme-grayscale) - 最小化灰度主题。`pi install npm:@codella/pi-theme-grayscale`
- [@taterdoge/pi-ayu](https://pi.dev/packages/@taterdoge/pi-ayu) - 受 Ayu 启发的暗色和亮色主题。`pi install npm:@taterdoge/pi-ayu`

> 亦见 [Package Collections](#package-collections) 中的 [pi-workstation](https://github.com/marv1nnnnn/pi-workstation)。

---

### Theme Tools

主题工具和辅助扩展。

- 🔥 [@sherif-fanous/pi-theme-sync](https://github.com/sherif-fanous/pi-theme-sync) - 自动将 Pi 主题与终端或操作系统外观同步，支持 DEC mode 2031 实时通知。`pi install npm:@sherif-fanous/pi-theme-sync`
- [pi-theme-switcher](https://github.com/milanglacier/pi-theme-switcher) - 根据环境变量、THEME_MODE 或一天中的时间自动切换亮暗主题。`pi install npm:pi-theme-switcher`
- [pi-theme-flip](https://github.com/adstastic/pi-theme-flip) - 添加命令来切换亮暗主题。`pi install npm:pi-theme-flip`
- [pi-system-theme](https://pi.dev/packages/pi-system-theme) - 将 Pi 主题与 macOS 亮暗外观同步。`pi install npm:pi-system-theme`
- [pi-macos-theme-sync](https://pi.dev/packages/pi-macos-theme-sync) - macOS 主题同步，无需轮询。`pi install npm:pi-macos-theme-sync`
- [@ogulcancelik/pi-ghostty-theme-sync](https://github.com/ogulcancelik/pi-extensions) - 将 Pi 主题与 Ghostty 终端颜色同步。`pi install npm:@ogulcancelik/pi-ghostty-theme-sync`

---

### Editor Integration

编辑器集成 Package，将 Pi 嵌入到 IDE 中。

- [pi-acp](https://github.com/svkozak/pi-acp) - Pi 的 ACP（Agent Client Protocol）适配器，桥接到 Zed 等编辑器。`npm install -g pi-acp`
- [VS Code Pi Chat Provider](https://marketplace.visualstudio.com/items?itemName=tintinweb.vscode-pi-model-chat-provider) - VS Code 语言模型聊天提供程序集成。
- [pi-vscode-extension](https://github.com/Zetaphor/pi-vscode-extension) - 将 Pi 嵌入为 VS Code 扩展。`pi install git:github.com/Zetaphor/pi-vscode-extension`
- [pi-ide-context](https://github.com/Andy8647/pi-ide-context) - 把 Neovim、VS Code、Obsidian 当前打开的文件、光标位置和选中文本注入 Pi 的上下文，省掉每轮复述改哪个文件；选区只在 60 秒内注入。`pi install npm:pi-ide-context`

> Zed 编辑器通过 ACP Registry 原生支持 Pi：配置 `"agent_servers": { "pi-acp": { "type": "registry" } }` 即可使用。


## Built on Pi Durable

源码直接运行在 [Pi Durable](https://earendil.com/posts/pi-durable/)（Earendil 的实验性 durable harness）上的项目，多数是独立应用或库，而不是 Pi Package。安装说明与数据边界见 [Pi Durable 专题](https://piindex.dev/zh/topics/pi-durable/)。

> pi-fabric（Subagents）、webfox（Web Access & Search）与 pi-durabletask-mcp（MCP Adapter）同样基于 Pi Durable，收录在 Packages 下。

- [Elflodge](https://github.com/elflodge/elflodge) - 开源 Pi 批处理平台：在自己的机器上并行运行数百个无人值守的沙箱 Agent，无需租用大批托管沙箱。一个任务 API 即可提交整批任务并获取结构化结果。Pi Durable 日志支持重启续跑。用 Docker 启动：`npx elflodge stack start`
- [Pots](https://github.com/Crokily/pi-durable-bot) - 基于 Pi Durable 的自托管聊天助手，支持微信和飞书，用 SQLite 保存会话。需 Node.js 24+，Windows 另需 Git for Windows。运行 `pots init` 配置后台服务，可访问本机文件和终端。 作者：[Crokily](https://github.com/Crokily)。 `npm install -g pi-durable-bot`
- [pi-pocket](https://github.com/TannerMidd/pi-pocket) - 自托管、移动优先的多人 Pi Web 应用：共享实时会话、中途引导与排队、分叉到 git worktree、定时任务与审批。所有会话由一个 Pi Durable harness 存进同一个 SQLite 文件。从 Git 仓库安装。
- [oppi](https://github.com/duh17/oppi) - iPhone、iPad Pi 客户端，配合自托管服务端使用。Durable 会话为实验功能：先在服务端开启 experimental.serverDurable，再在 App 的实验设置中打开。`npm install -g oppi-server`
- [pi-imessage](https://github.com/daya0576/pi-imessage) - macOS 自托管 iMessage 机器人：每个聊天一个 Durable 会话，支持定时任务、记忆与小型 Web 界面。npm 版 0.0.43 早于 Pi Durable 迁移，Durable 版本需从源码构建。
- [@geminixiang/mikan](https://github.com/geminixiang/mikan) - 面向 Slack、Telegram、Discord 与 GitHub 的自托管团队 Agent：每个频道或私信都有独立的沙箱工作区，每个对话作为一个 Durable 会话运行。`npm install -g @geminixiang/mikan`
- [ha-pi-durable (Hearth Pi)](https://github.com/cosmyo/ha-pi-durable) - 实验性 Home Assistant App：Durable Agent 只读取授权实体，灯光与开关操作需人工批准，崩溃恢复时不重放中断的调用。技术预览。
- [Cloudflare Agents SDK](https://github.com/cloudflare/agents) - agents/harness/pi 适配器在 Durable Object 中运行 Pi Durable，并将状态存进 Durable Object 的 SQLite；Pi Durable 为 peer 依赖。`npm install agents`
- [@netzlabor/pi-durable-postgres](https://github.com/j-koester/pi-durable-postgres) - Pi Durable 的 PostgreSQL 存储后端，通过上游存储一致性测试。Alpha 阶段，固定 Pi Durable 1.0.3。`npm install @netzlabor/pi-durable-postgres`
- [chord-postgres](https://github.com/Tctcl/chord-postgres) - 通过 Chord 存储层将 Pi Durable 会话保存到 PostgreSQL。每个数据库模式（schema）仅支持一个写入者，需兼容版本的 Chord 和 Pi Durable。 作者：[Tctcl](https://github.com/Tctcl)。 `npm install chord-postgres`
- [@rivet-dev/pi](https://github.com/rivet-dev/agents) - 将 Pi 作为 durable Rivet Actor 运行。基于 Pi Durable 的版本（0.5.0）目前只在仓库中，npm 0.1.0 尚未使用 Pi Durable。
- [roamgate](https://github.com/powerfooI/roamgate) - Herdr 的桌面与移动客户端：控制终端、监控 Coding Agent、审阅 diff。内置助手运行在使用 SQLite 存储的 Pi Durable 上。
- [pi-on-cf](https://github.com/harshil1712/pi-on-cf) - 实验性单用户 Cloudflare Coding Agent，每个会话一个 Durable Object 和一个容器工作区。没有认证，需用 Cloudflare Access 保护。
- [antiproton](https://github.com/botiverse/antiproton) - Cloudflare 上的多租户 Agent 运行时：每个租户与 Agent 一个 Durable Object，工具网关让凭据不进入模型上下文；每个对象内由 Pi Durable 运行 Agent。
- [sift](https://github.com/timReynolds/sift) - GitHub Action 形式的多 Agent PR 审查：主审与各专项审查者在 Docker 工作区中检查代码，每个 PR 保存一份 SQLite 快照。仅用于受信任仓库，跳过 fork PR。
- [pi-durable-subagents](https://github.com/anasalqoyyum/pi-durable-subagents) - Pi 扩展：后台子代理可查看、引导，重启后可恢复，可选在 git worktree 中隔离。`pi install git:github.com/anasalqoyyum/pi-durable-subagents`
- [@usecontextlayer/pi-durable-assistant-ui](https://github.com/usecontextlayer/pi-durable-assistant-ui) - 将 Pi Durable 会话接入 React 19 的 Assistant UI。使用内置 HTTP 客户端时，应用需提供 HTTP/SSE 接口。仓库附本地示例。 作者：ContextLayer。 `npm install @usecontextlayer/pi-durable-assistant-ui`
- [Gooko](https://github.com/yikZero/gooko) - 基于 Pi Durable 的自托管助手，支持编程和定时任务，会话保存在本机 SQLite。可从 GitHub Releases 安装 Mac 应用或在 Mac、Linux 上运行服务端。智能体没有沙箱，可用当前账号读写文件、执行命令和使用登录凭据。相关消息、文件与命令输出会发往所选模型服务商，需订阅或 API 密钥，可能产生费用。作者：[yikZero](https://github.com/yikZero)。


## Clients & SDKs

不 fork Pi 的 agent 核心。它们运行你已经安装的 Pi，并提供另一种界面或编程访问：GUI、桌面、Web 与 TUI 前端，以及 SDK 和 RPC 封装。[替代发行版](#alternative-distributions)自带 fork 后的 agent 核心，不需要安装 Pi。

- 🔥 [@jmfederico/pi-web](https://github.com/jmfederico/pi-web) - 浏览器监督真实工作区中的 Pi 会话，断线不杀进程。[pi-web.dev](https://pi-web.dev/) `pi install npm:@jmfederico/pi-web`
- [pitago](https://github.com/cavaldos/pitago) - Pi 编程助手的精美终端 UI（TUI）前端：实时流式聊天、侧边栏会话/模型/token 统计、命令面板、主题、市场、图片视觉支持。独立 Go/Bubble Tea CLI，通过 `pi --mode rpc` 驱动，非 Pi Package。
- [Pace](https://github.com/bubbleptr/pace) - Pi 编程助手的桌面 GUI（早期 0.y.z）：会话时间线与轨迹，每一轮的费用和 token 以 Pi 自己的日志为准。Electron + React；共享 `~/.pi/agent`，不 fork Pi，并内置 Pi 运行时。从 GitHub Releases 安装最新的 Apple Silicon DMG 或 Linux x64 AppImage/deb。
- [Pi GPUI](https://github.com/bytesbay/pi-gpui) - Pi 编程助手的原生桌面应用，用 Rust 和 GPUI 编写（没有 Electron 或 webview），支持 macOS（Apple Silicon）和 Linux（beta）。通过 RPC 运行你已安装的 Pi，每个打开的会话一个进程：带分叉的会话树、扩展提问直接在对话中回答、任意语言的插件。`pi-gpui` 包提供 `/gpui`，把终端会话转到应用里。`brew install --cask bytesbay/tap/pi-gpui` · `pi install npm:pi-gpui`
- [pi-agent-python-sdk](https://github.com/cheenulabs/pi-agent-python-sdk) - 非官方社区 Python SDK：以 RPC 模式启动 Pi CLI，提供类型化的同步/异步 API，支持提示、流式事件、会话与 RPC 控制。`python -m pip install pi-agent-python-sdk` · [PyPI](https://pypi.org/project/pi-agent-python-sdk/)
- [PiRC](https://github.com/pirc-dev/pirc) - 通过手机或浏览器查看和控制多台 macOS、Linux 主机上的 Pi 会话。上游说明托管中继支持端到端加密，自托管中继不提供此功能。 作者：[soarez](https://github.com/soarez)。 `pi install npm:pirc-extension`
- [Ordewell](https://github.com/ordewell/ordewell) - 开源工具（维护者 [ac-ciano](https://github.com/ac-ciano)）：把一个目标拆成可编辑的任务计划并行执行（Git 仓库中每个任务使用独立分支和 worktree），由你审查后合并。通过 RPC 模式运行你已安装的 Pi（1.5.2 或更高版本），Pi 既可做规划器，也可执行任务。独立应用（终端、桌面、VS Code），非 Pi Package。`npm install -g ordewell`
- [Orbi](https://github.com/orbi-build/orbi) - xqliu 开发的 GitHub Issue 自动化工具，支持[自托管部署](https://github.com/orbi-build/orbi/blob/main/docs/installation.mdx)。给 Issue 加上 `ai-ready` 标签后，Orbi 调用 Pi CLI 在独立的 Git 工作树中实现任务，另开会话对照验收条件复审。复审和 CI 通过后可自动合并 PR，发版需单独触发。需仓库写权限，Pi 进程继承运行器的 GitHub 凭据。远程模型服务商可收到任务和代码上下文，可能产生费用。
- [pi-n](https://github.com/zhexusun10/pi-n) - [zhexusun10](https://github.com/zhexusun10) 开发的编程工作台，内置 Pi。可在对话旁审阅差异，也可让多个 Pi 并行工作，按任务依赖交接文件改动。需自行授权模型服务。[下载](https://github.com/zhexusun10/pi-n/releases/latest) macOS、Windows 桌面版或 Linux 本地浏览器版。
- [Amble](https://github.com/AmbleCode/Amble) - 通过 `pi --mode rpc` 运行本机已安装的 Pi，可用手机预览正在开发的网页应用。主机需保持在线。局域网免费，外网可用付费中继或自配 Tailscale。
- [Uncrooked](https://github.com/uncrooked/homebrew-tap) - Meridian 15 Ltd. 的网页反馈应用，需 Apple 芯片、macOS 15+ 和 Pi 1.0+。接入 Pi 会安装一个扩展。需麦克风、录屏和浏览器自动化权限，可读取会话和项目文件。语音在本机转写，文字、截图、网址和相关代码经 Pi 发往模型服务商。前 10 次录制免费，之后每月 15 美元或每年 99 美元。 `brew install --cask uncrooked/tap/uncrooked`


## Alternative Distributions

Pi 的 fork/替代发行版，提供开箱即用的增强体验。

- [oh-my-pi](https://github.com/can1357/oh-my-pi) - Pi 的增强 fork（约 25.8k★），集成 40+ provider、32 内置工具、LSP/DAP、Python 运行时、浏览器自动化。独立 CLI，非 Pi Package。不要和 npm 上无关的 `oh-my-pi`（acidsugarx）搞混。`curl -fsSL https://omp.sh/install | sh`
- [mu](https://github.com/qybaihe/mu) - 基于 Pi 的编程 Agent，带判定内核：小而快的判定模型在 40 个判定点上替主模型做例行决定（上下文取舍、命令安全、是否真的完成、提示注入筛查）。独立 CLI，另有桌面端，不是 Pi Package。`npm install -g mu-agent`


## Community Resources

不是 Pi fork 的网站、目录和其他社区资源。

- [omp packages](https://omppackages.com) - oh-my-pi 的 npm 插件目录，附带用户报告：每个 Pi Package 在 omp 上能否运行；并提供可放入 package README 的状态徽章。网站，非 Pi Package。作者 [paymog](https://github.com/paymog/omp-packages)。
- [Piagent](https://piagent.fyi/) - 按用途整理 Pi 扩展、主题、技能和工具，提供入门指南、版本说明及社区新闻。
- [Best Pi extensions for unattended runs](https://orbi.build/blog/best-pi-extensions/) - Orbi 团队在无终端和桌面会话的环境中测试了 20 个 Pi 扩展，记录哪些需要交互界面、哪些会改写后续会话的配置。


## Contributing

欢迎贡献！请通过以下方式参与：

1. **提交 PR** — 添加新的 Skills、Packages 或资源链接
2. **报告问题** — 发现过期链接或错误描述请提 Issue
3. **分享配置** — 分享你的 Pi 配置和常用包组合

### 贡献规范

- 使用中文描述，保留英文名称和命令
- 每个条目包含名称、链接、描述和安装命令（如果适用）
- 按功能分类，保持格式一致
- 优先选择有 GitHub 仓库或项目自身文档的资源
- 标注作者信息（如有）
- 仅在发布者和源码仓库可核实的情况下标注“Pi 官方”；不要根据安装方式、包名是否带 scope 或目录收录情况判断归属

### 可选的 “Listed on Pi Index” 徽章

如果希望读者从项目 README 找到本目录，欢迎加上指向 [Pi Index](https://piindex.dev/) 的链接。添加徽章完全自愿，不是收录或贡献的要求。

添加此徽章不影响一个包是否被收录、如何被收录，也不影响是否被推荐。

```markdown
[![Listed on Pi Index](https://piindex.dev/pi-index-badge.svg)](https://piindex.dev/)
```

上面的代码把徽章指向 Pi Index 首页。如果该包已有指南页，可以把同一张图片指向该页面，例如 `https://piindex.dev/packages/pi-web-access/`。

### npm Scope 迁移说明

Pi 官方核心 npm 包已从 `@mariozechner` 迁移到 `@earendil-works`。下表列出的是核心包的命名变化，不是社区扩展的命名规则；各扩展仍使用其发布者指定的完整包名。

| 旧包名 | 新包名 |
|--------|--------|
| `@mariozechner/pi-coding-agent` | `@earendil-works/pi-coding-agent` |
| `@mariozechner/pi-agent-core` | `@earendil-works/pi-agent-core` |
| `@mariozechner/pi-ai` | `@earendil-works/pi-ai` |
| `@mariozechner/pi-tui` | `@earendil-works/pi-tui` |

---

## License

本列表采用 [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) 许可。

> 数据来源于 [pi.dev/packages](https://pi.dev/packages)、GitHub、npm 和社区公开资源。
> 各项目版权归原作者所有，遵循其各自的许可证条款。

---

*本文档最后更新于 2026 年 9 月（来源说明修订；包选录和数量数据截至 2026 年 8 月）。Pi 生态持续发展，建议定期查看 [pi.dev/packages](https://pi.dev/packages) 获取最新信息。*

<!-- END OF awesome-pi-list.md Part 2 -->
