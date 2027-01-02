English | [中文](./README.md)

# Awesome Pi [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

[Browse the website](https://piindex.dev/) · Find resources by category, read descriptions, and copy installation commands.

> A community-maintained list of [Pi Coding Agent](https://pi.dev) packages. Pi is a terminal AI coding harness by earendil-works with a thriving package ecosystem. Most listed extensions, skills, and themes are published by community authors; inclusion does not imply an official Pi release or endorsement.

[![Browse the Pi Index website](./site/public/pi-index-badge.svg)](https://piindex.dev/?utm_source=github&utm_medium=referral&utm_campaign=readme&utm_content=badge-en)
[![Pi](https://img.shields.io/badge/Pi-v0.84+-blue.svg)](https://pi.dev)
[![Packages](https://img.shields.io/badge/Packages-5500+-green.svg)](https://pi.dev/packages)
[![License](https://img.shields.io/badge/License-CC0-lightgrey.svg)](https://creativecommons.org/publicdomain/zero/1.0/)

[Pi Coding Agent](https://pi.dev) is an AI coding harness that supports Extensions, Skills, Themes, and Prompt Templates through its Package system. This list curates community packages to help developers build an efficient AI-powered coding environment.

```
# Install the Pi core CLI
curl -fsSL https://pi.dev/install.sh | sh

# Install a community package (example)
pi install npm:context-mode

# List installed Pi packages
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

> **Package names and sources**: `npm:` only means installation from npm; both `name` and `@scope/name` can be community packages. An `@scope` is an npm namespace, and its presence or absence does not establish official Pi status. Use each project's full published package name and check its publisher and source repository. See [npm's scope documentation](https://docs.npmjs.com/about-scopes/).
>
> [pi.dev/packages](https://pi.dev/packages) is an ecosystem package catalog. Inclusion does not imply an official Pi release, review, or endorsement. The [Pi Package documentation](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md) explains npm / Git distribution and catalog discovery.
>
> Distinguish the [official Pi core](https://github.com/earendil-works/pi) (such as `@earendil-works/pi-coding-agent`), [upstream extension examples](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/examples/extensions), and packages published independently by their authors. An official example of a feature does not make a community package implementing it an official release.

### Web Access & Search

Web search and content fetching packages that give Pi access to internet information.

- 🔥 [pi-web-access](https://github.com/nicobailon/pi-web-access) - Web search, URL fetching, PDF extraction and YouTube analysis. Keyless search defaults to Exa MCP with configured fallbacks; DuckDuckGo is explicit-only. `pi install npm:pi-web-access`
- 🔥 [@juicesharp/rpiv-web-tools](https://github.com/juicesharp/rpiv-mono) - Pluggable web search (Brave, Tavily, Serper, Exa, Jina, Firecrawl, SearXNG, Ollama). `pi install npm:@juicesharp/rpiv-web-tools`
- 🔥 [@ollama/pi-web-search](https://pi.dev/packages/@ollama/pi-web-search) - Ollama web search and fetch API integration. `pi install npm:@ollama/pi-web-search`
- [pi-better-web-search](https://github.com/zhexusun10/pi-better-web-search) - One provider-native `web_search` tool that returns raw provider results (no dedup, re-ranking or summarization) and falls back across authenticated providers; native DeepSeek Search/Fetch and URL analysis via DeepSeek/Gemini/Ollama. `pi install npm:pi-better-web-search`
- [pi-smart-fetch](https://github.com/Thinkscape/agent-smart-fetch) - Desktop browser TLS emulation, batch fetching, multi-format output (markdown/html/text/json). `pi install npm:pi-smart-fetch`
- [@narumitw/pi-firecrawl](https://github.com/narumiruna/pi-extensions) - Firecrawl-powered web scraping, crawling, URL discovery, and web search. `pi install npm:@narumitw/pi-firecrawl`
- [@code-yeongyu/pi-webfetch](https://github.com/code-yeongyu/pi-webfetch) - URL content fetching with markdown/plain text/raw HTML support. `pi install git:github.com/code-yeongyu/pi-webfetch`
- [@code-yeongyu/pi-websearch](https://github.com/code-yeongyu/pi-websearch) - Provider-backed web search with configuration gating and TUI status. `pi install git:github.com/code-yeongyu/pi-websearch`
- [webfox](https://github.com/mavam/webfox) - Multi-provider web search, page extraction, grounded answers and deep research as a CLI, library and Pi extension; the webfox/durable entry installs the same tools in a Pi Durable host. `pi install npm:webfox`
- [@keenable/pi-search](https://pi.dev/packages/@keenable/pi-search) - Keenable web search and page fetch as native tools (`keenable_search`, `keenable_fetch`). Keyless by default on a rate-limited public tier; `KEENABLE_API_KEY` lifts the hourly cap. `pi install npm:@keenable/pi-search`
- [pi-free-search](https://github.com/terry2010/pi-free-search) - Search across multiple engines with deduplicated rankings and failure cooldowns. Default search needs no API key. Some sources require keys or opt-in. Parallel mode sends queries to multiple providers. By [terry2010](https://github.com/terry2010). `pi install npm:pi-free-search`
- [youtube-transcript-skills](https://github.com/tubeagentkit/youtube-transcript-skills) - Agent skill that fetches YouTube video transcripts (available caption languages, optional timestamps) and searches videos and channels through the GetYouTubeTranscript API; needs a paid GetYouTubeTranscript API key (100 free credits on sign-up). `pi install git:github.com/tubeagentkit/youtube-transcript-skills`
- [@gagansd/pi-web-search](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-web-search) - Use `search` to find web pages and code or read URLs. Results include citations and can be ranked by a model. Queries go to external search providers. No API key is required by default. Requires Pi 1.0+ and Node 22.19+. By [GaganSD](https://github.com/GaganSD). MIT. `pi install npm:@gagansd/pi-web-search`

---

### MCP Adapter

MCP (Model Context Protocol) adapter packages for connecting to external tool ecosystems.

- 🔥 [pi-mcp-adapter](https://github.com/nicobailon/pi-mcp-adapter) - On-demand MCP discovery and calls, lazy startup, metadata caching and optional direct tools. The author estimates ~200 tokens for the proxy definition, excluding discovery and call content. `pi install npm:pi-mcp-adapter`
- [pi-durabletask-mcp](https://github.com/Nyarlathoteppppp/pi-durabletask-mcp) - External MCP bridge maintained by Nyarlathoteppppp for Claude/Codex delegation to Pi, with steering, same-session follow-ups and optional SQLite restart recovery. Requires configured global Pi; not a Pi extension. `npm install -g pi-durabletask-mcp`
- [toolcue](https://github.com/AbderrhmanAbdellatif/toolcue) - Replaces Pi’s `tool_search` with local keyword matching over tool names, descriptions, parameters and servers. Activates 5 matches by default plus up to 3 tools that supply required IDs. Search needs no model, key or network and does not run the tools. Requires Pi 1.2+. By [AbderrhmanAbdellatif](https://github.com/AbderrhmanAbdellatif). `pi install npm:toolcue`

> MCP ecosystem integration: [Bright Data Web MCP](https://github.com/earendil-works/pi/discussions/76), [Scrapeless MCP](https://github.com/earendil-works/pi/discussions/74), and any MCP-compatible server.

---

### Subagents

Subagent packages for task delegation, parallel execution, and multi-agent orchestration.

- 🔥 [pi-subagents](https://github.com/nicobailon/pi-subagents) - Community subagent extension maintained by Nico Bailon (nicobailon), with chain, parallel execution, and TUI clarification. `pi install npm:pi-subagents`
- 🔥 [@tintinweb/pi-subagents](https://github.com/tintinweb/pi-subagents) - Claude Code-style subagents using host SDK sessions, with parallel background tasks, live widgets and optional Git worktree isolation. `pi install npm:@tintinweb/pi-subagents`
- 🔥 [@gotgenes/pi-subagents](https://pi.dev/packages/@gotgenes/pi-subagents) - Friendly fork of tintinweb's subagents. `pi install npm:@gotgenes/pi-subagents`
- [@narumitw/pi-subagents](https://github.com/narumiruna/pi-extensions) - Subagents with single/parallel/chain execution modes. `pi install npm:@narumitw/pi-subagents`
- [pi-interactive-subagents](https://github.com/HazAT/pi-interactive-subagents) - Async interactive subagents, fully non-blocking with multiplexer support. `pi install git:github.com/HazAT/pi-interactive-subagents`
- [pi-agent-bus](https://github.com/kylebrodeur/pi-agent-bus) - Agent orchestration runtime based on MessageBus pub/sub. `pi install npm:pi-agent-bus`
- [roach-pi](https://github.com/tmdgusya/roach-pi) - Strict engineering discipline multi-agent orchestration suite (clarify→goal→verifier→subagent→review→LSP→MCP). `pi install git:github.com/tmdgusya/roach-pi`
- 🔥 [pi-fabric](https://github.com/monotykamary/pi-fabric) - Programmable tool runtime: compose core tools, MCP, agents, and workflows in checked TypeScript. `pi install npm:pi-fabric`
- 🔥 [@quintinshaw/pi-dynamic-workflows](https://github.com/QuintinShaw/pi-dynamic-workflows) - Fan one request across isolated subagents, route models per task, and cross-check results. `pi install npm:@quintinshaw/pi-dynamic-workflows`
- [@gagansd/pi-subagents](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-subagents) - Lightweight subagent extension that runs parallel tasks in separate native Pi sessions, with read-only and edit modes and batched reports. By [GaganSD](https://github.com/GaganSD). MIT. `pi install npm:@gagansd/pi-subagents`

---

### UI Enhancement

Terminal UI enhancement packages for better interactive experience.

- 🔥 [@narumitw/pi-statusline](https://github.com/narumiruna/pi-extensions) - Rich status bar showing model, tools, git branch, context usage, token totals, cost, and time. `pi install npm:@narumitw/pi-statusline`
- 🔥 [pi-powerline-footer](https://pi.dev/packages/pi-powerline-footer) - Powerline-style status bar extension. `pi install npm:pi-powerline-footer`
- 🔥 [pi-btw](https://github.com/dbachelder/pi-btw) - `/btw` side question command without polluting the main conversation. Multiple versions available (dbachelder, juicesharp, Naru). `pi install npm:pi-btw`
- 🔥 [@juicesharp/rpiv-voice](https://github.com/juicesharp/rpiv-mono) - `/voice` on-device Whisper dictation — no cloud, no API key. `pi install npm:@juicesharp/rpiv-voice`
- [@sfgartland/better-pi-voice](https://github.com/sfgartland/better-pi-voice) - Streaming dictation with Deepgram or local Parakeet, biased by keyterms mined from your repo and session, with replay/salvage recovery so a dropped socket never loses a sentence. `pi install npm:@sfgartland/better-pi-voice`
- [pi-caveman](https://github.com/jonjonrankin/pi-caveman) - Makes Pi talk like a caveman, reducing output tokens by ~75%. `pi install npm:pi-caveman`
- [whimsical](https://github.com/mitsuhiko/agent-stuff) - Replaces "thinking..." with fun random phrases (e.g., "Hiking through the headers..."). `pi install git:github.com/mitsuhiko/agent-stuff`
- [notify](https://github.com/mitsuhiko/agent-stuff) - Desktop notification on agent completion (OSC 777). `pi install git:github.com/mitsuhiko/agent-stuff`
- [@narumitw/pi-caffeinate](https://github.com/narumiruna/pi-extensions) - Cross-platform sleep prevention, keeps system awake during long prompts. `pi install npm:@narumitw/pi-caffeinate`
- [pi-ext](https://github.com/tomsej/pi-ext) - Comprehensive UI suite: leader-key floating panel, powerline footer, tool pill tags, telescope fuzzy finder. `pi install git:github.com/tomsej/pi-ext`
- [@juicesharp/rpiv-btw](https://github.com/juicesharp/rpiv-mono) - Juicesharp's btw side conversation variant. `pi install npm:@juicesharp/rpiv-btw`
- [pi-code-render](https://github.com/chengyayu/pi-code-render) - Renders fenced code blocks as theme-colored full-width cards with a `[COPY]` button at the end of the first line; click anywhere on a card to toggle between the card and the raw fenced markdown. Copies are confirmed briefly in the footer without polluting the conversation. `pi install npm:pi-code-render`
- [pi-starline](https://github.com/Andy8647/pi-starline) - Starship-style statusline, Opencode-style editor chrome, and fullscreen mouse control: drag-select to copy, click to expand a single tool box, click to place the caret. Colours support `$ref` reuse. `pi install npm:pi-starline`
- [pi-tidy](https://github.com/Andy8647/pi-tidy) - Tool folding: a reply's tool calls collapse into one line, click for one row per call. Edit diffs stay side by side and height-capped; failed calls and background jobs are never folded away. `pi install npm:pi-tidy`
- [pi-ghostty-tab](https://github.com/Andy8647/pi-ghostty-tab) - Ghostty tab titles as a status readout: spinner, task summary, done / failed / waiting icons, and a system notification when the tab is not focused. `pi install npm:pi-ghostty-tab`
- [pi-webman](https://github.com/steelburn/pi-webman) - A browser cockpit for the Pi session running in your terminal: live transcript, token flux, context pressure, model core, thinking level, tool loadout, activity log, plus `/` command completion and a keyboard-driven command palette. Loopback-only web UI, zero runtime dependencies. `pi install npm:pi-webman`
- [@spinejit/pi-compact-tree](https://github.com/GhabiX/pi-compact-tree) - Compact process tree for Pi's terminal UI: folds tool calls into one-line summaries and thinking into titles, with a borderless input, one-line footer, and companion themes. By [GhabiX](https://github.com/GhabiX). Apache-2.0. `pi install npm:@spinejit/pi-compact-tree`
- [@spinejit/pi-btw-cached](https://github.com/GhabiX/pi-btw-cached) - `/btw` side questions for Pi: ask about the running main session on the same prompt-cache prefix without running tools or writing to session history. By [GhabiX](https://github.com/GhabiX). Apache-2.0. `pi install npm:@spinejit/pi-btw-cached`
- [pi-slate](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-slate) - Customizable terminal workbench for Pi with a session sidebar, inline syntax-highlighted diffs, and image previews in compatible terminals. By [GaganSD](https://github.com/GaganSD). MIT. `pi install npm:pi-slate`
- [@accodev/hairline](https://github.com/accodev/hairline) - View context usage in the footer and click to change models or thinking levels in full-screen mode. The 5-hour and 7-day limits are shown only for Anthropic subscriptions. By [accodev](https://github.com/accodev). `pi install npm:@accodev/hairline`
- [pi-claude-code-ui](https://github.com/FammasMaz/pi-claude-code-ui) - Groups consecutive tool calls and highlights file changes in Pi’s terminal. Patches the UI at runtime. By default the model adds a brief label to each Bash call. Disable labels with `/cc-tools intent off`. By [FammasMaz](https://github.com/FammasMaz). `pi install npm:pi-claude-code-ui`
- [chyron](https://github.com/claydugo/chyron) - Fast Rust status line and tmux pane tracker for Pi and seven other coding agent CLIs: shows context before auto-compact, prompt cache expiry, rate-limit pace, and git/jj state with 9 built-in themes and 16 color schemes. By [claydugo](https://github.com/claydugo). MIT. `brew install claydugo/tap/chyron && chyron install --target pi`

---

### Security & Permission

Security and permission control packages.

- [@thruwire/foreman-pi](https://github.com/thruwire/foreman/tree/main/integrations/pi) - Jev-powered agent supervisor for Pi and Pi Durable. Checks tool activity, project responsibilities, and completion. Requires `foreman-core>=0.4.4` on `PATH`, `TYPESAFE_API_KEY`, and Node 22.19+; tested with Pi/Pi Durable 1.0.4, with Pi Durable requiring a Node host that supports subprocesses. `pi install npm:@thruwire/foreman-pi`
- [pi-jev (y0usaf)](https://github.com/y0usaf/pi-jev) - Jev judgments for tool calls and results, plus a `jev_ask` tool. Defaults to shadow observation mode; Jev requests require `TYPESAFE_API_KEY`. `pi install npm:@y0usaf/pi-jev`
- [pi-warden](https://github.com/DevMortimer/pi-warden) - Tool-call and project-rule supervision with TypeSafe Jev or OpenRouter, plus offline pattern checks. Requires Node 22.19+; model judgments are not a sandbox. `pi install npm:pi-warden`
- 🔥 [@gotgenes/pi-permission-system](https://github.com/gotgenes/pi-packages) - Three-tier permission states (allow/deny/ask), lifecycle hook integration, subagent permission forwarding, audit logs. `pi install npm:@gotgenes/pi-permission-system`
- [@aliou/pi-guardrails](https://github.com/aliou/pi-guardrails) - Safety guardrail suite: file protection policies, path access control outside the workspace, confirmation/blocking of risky shell commands, with guided onboarding. `pi install npm:@aliou/pi-guardrails`
- [pi-sandbox](https://github.com/carderne/pi-sandbox) - OS-level bash sandbox (Anthropic sandbox-runtime) plus file allow/deny, with interactive approval on intercept. `pi install npm:pi-sandbox`
- [pi-permission-system](https://pi.dev/packages/pi-permission-system) - Permission enforcement extension. `pi install npm:pi-permission-system`
- [@vigolium/piolium](https://pi.dev/packages/@vigolium/piolium) - Multi-phase security audit with specialized subagents, isolated context windows, and concurrency limits. `pi install npm:@vigolium/piolium`
- [pi-hooks/permission](https://github.com/prateekmedia/pi-hooks) - Four-tier permission control (Minimal/Low/Medium/High). `pi install npm:pi-hooks`
- [filter-output](https://github.com/michalvavra/agents) - Automatically captures sensitive values and redacts them before sending to the AI. `pi install git:github.com/michalvavra/agents`
- [security](https://github.com/michalvavra/agents) - Blocks dangerous commands (e.g., sudo) requiring explicit user approval. `pi install git:github.com/michalvavra/agents`
- [pi-vetter](https://github.com/jesset/pi-vetter) - On-demand supply-chain risk assessment for npm packages via `/vet` and `/vet-install`: OSV advisories, provenance verification, static patterns, and version diffs with ALLOW/ASK/DENY reports. A clean report does not prove safety. `pi install npm:pi-vetter`
- [pi-verdict](https://github.com/jesset/pi-verdict) - Experimental tool-call permission gate with rules first, a context-aware model classifier for uncertain actions, and allow/ask/deny decisions. Model calls add latency and cost; not an OS-level sandbox. `pi install npm:pi-verdict`
- [@gagansd/pi-automode](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-automode) - Checks tool calls against command and path rules with local approvals. This beta is off by default. Enabling it with `/automode on` blocks MCP and custom tools. Optional model review may send full commands and path metadata to the model. Approved commands run with your full user permissions. Requires macOS or Linux, Pi 1.0+, and Node 22.19+. By [GaganSD](https://github.com/GaganSD). MIT. `pi install npm:@gagansd/pi-automode`
- [cc-safety-net](https://github.com/kenryu42/cc-safety-net) - Blocks destructive Git and filesystem commands, such as `git reset --hard` and `rm -rf`, and access to secrets such as SSH keys and `.env` files before a tool call runs. It checks what a command does, including commands inside `bash -c`. It is not a sandbox. `pi install npm:cc-safety-net`
- [pi-github-app-auth](https://github.com/tonyputi/pi-github-app-auth) - Separate GitHub App identity with short-lived installation tokens for `git` and `gh` commands in Pi's agent `bash` tool, without changing personal terminal credentials. By [tonyputi](https://github.com/tonyputi). `pi install npm:pi-github-app-auth`
- [claude-bulkhead](https://github.com/dooly6276/claude-bulkhead) - Pi extension (`pi/extension.js`, the same guards also ship as a Claude Code and Codex plugin) that reads the bash command text before Pi runs it and blocks commands that cannot be undone, with the reason and the safe form, for example `rm -rf $D/` and `rsync --delete` when the variable can be empty, or `pkill -f node` hitting other sessions. No dependencies. It only sees command text, not deletes inside a script, and is not a sandbox. By [dooly6276](https://github.com/dooly6276). `pi install npm:claude-bulkhead`
- [Layer Guard](https://github.com/ztxtech/layer-guard) - Local Python 3.13+ CLI and MCP server that checks new file paths against TOML rules and issues 10-minute receipts. Pi requires a custom adapter and a `version = 1` rules file. The [example adapter in Pi Index PR #125](https://github.com/bubbleptr/awesome-pi/pull/125#issuecomment-8023925444) forwards `write` and `edit` requests to a local hook. Shell writes are outside its scope. By [ztxtech](https://github.com/ztxtech). MIT.
- [hardenship](https://github.com/TranHoaiPhu/hardenship) - Check source code and release artifacts for potential secret exposure and unintended files. Review the static analysis findings before publishing. By [TranHoaiPhu](https://github.com/TranHoaiPhu). `pi install npm:hardenship`
- [pi-undohaven](https://github.com/Antipas/undohaven) - Saves encrypted snapshots of the Pi agent directory and the `.pi` directory of trusted projects for rollback or migration. Requires Node.js 22.19+ and a passphrase. Local backups are free. Cloud history requires UndoHaven Pro. `pi install npm:pi-undohaven`
- [@pushary/pi](https://github.com/Pushary/pushary-pi) - Approve Pi and oh-my-pi tool calls on a phone or in the terminal. Phone delivery requires an API key and a paid plan. Pushary can receive commands, paths, file changes and reply excerpts. Automatic redaction may miss secrets. `pi install npm:@pushary/pi`

---

### Dev Tools & Code Intelligence

Development tools and code intelligence packages.

- [pi-jev (TheoOliveira)](https://github.com/TheoOliveira/pi-jev) - Task-based tool and Skill selection with Jev, plus structured judgments. Automatic routing is off by default; Jev requests require `TYPESAFE_API_KEY` or a local key file. `pi install npm:pi-jev`
- [pi-jev-code](https://github.com/KamilPostrozny/pi-jev-code) - Single-agent Jev search ranking, pre-edit checks, and task-baseline diff review. Requires Pi 0.85+, Node 20+, and TYPESAFE_API_KEY. Clone the repository and run its install.sh first; replace the path below with that checkout. `pi install /absolute/path/to/pi-jev-code`
- 🔥 [pi-lens](https://github.com/apmantza/pi-lens) - Real-time code feedback — LSP, linters, formatters, type checking, structural analysis. `pi install npm:pi-lens`
- [pi-agent-ide](https://github.com/alexshpunt/pi-agent-ide) - Unified agent-native IDE for Pi: guarded editing, text/AST/LSP search, persistent terminals, interactive debugging, visual inspection, diagnostics, undo, and progressive capability guides. `pi install npm:pi-agent-ide`
- 🔥 [@nitra/cursor](https://pi.dev/packages/@nitra/cursor) - CLI to download Cursor rules into local repositories. `pi install npm:@nitra/cursor`
- 🔥 [@narumitw/pi-lsp](https://github.com/narumiruna/pi-extensions) - Configurable LSP diagnostics and source fixes, routed by file extension. `pi install npm:@narumitw/pi-lsp`
- [@ff-labs/pi-fff](https://pi.dev/packages/@ff-labs/pi-fff) - FFF-powered fuzzy file and content search. `pi install npm:@ff-labs/pi-fff`
- [@narumitw/pi-retry](https://github.com/narumiruna/pi-extensions) - Retry support on provider response failures. `pi install npm:@narumitw/pi-retry`
- [@code-yeongyu/pi-lsp-client](https://github.com/code-yeongyu/pi-lsp-client) - LSP integration: rename, go-to-definition, find references, diagnostics. `pi install git:github.com/code-yeongyu/pi-lsp-client`
- [@code-yeongyu/pi-ast-grep](https://github.com/code-yeongyu/pi-ast-grep) - AST-aware code search/replace supporting 25 languages. `pi install git:github.com/code-yeongyu/pi-ast-grep`
- 🔥 [pi-interactive-shell](https://github.com/nicobailon/pi-interactive-shell) - Run interactive CLIs (vim / psql / ssh / rebase) in a TUI overlay the user can take over. `pi install npm:pi-interactive-shell`
- [pi-tiaforge](https://github.com/tia-forge/tiaforge-plugins/tree/main/pi-plugin) - Search Siemens TIA Portal documentation and generate or render ladder diagrams. Cloud services require separate keys. Rendering is metered. Project access requires TiaLink on Windows and is read-only without authorization. By [tia-forge](https://github.com/tia-forge). `pi install npm:pi-tiaforge`
- [pi-coding-harness](https://github.com/0xZeus1111/pi-coding-harness) - Adds Pi extensions and verification scripts to a Git project. Blocks selected edits pending approval and checks delivery. Cross-review requires `pi-subagents`. By [0xZeus1111](https://github.com/0xZeus1111). `npx -y pi-coding-harness@0.2.17 /path/to/project`
- [rust-convert](https://github.com/TranHoaiPhu/rust-convert) - Assesses which modules to port to Rust, checks for weakened tests and compares outputs. Differential tests run specified commands or send cases to HTTP endpoints. Report redaction is opt-in. By [TranHoaiPhu](https://github.com/TranHoaiPhu). `pi install npm:rust-convert`
- [pi-first-worker](https://github.com/primitivesystemsdev/pi-first-worker) - Queue a TypeScript background job in SQLite with /first-job. Reopen Pi to check it with /check-first-job, then run the worker in a terminal. Try a 100,000-row CSV export with /first-export. Use a trusted project, the npm build of Pi 1.11.0 and Node 24.24+ on 24.x. Runs with your permissions, reads sample.json (up to 256 KiB) and saves work in the project. The demo runs offline after setup. Pi and your own function can use the network. By Primitive Systems. `pi install --local git:github.com/primitivesystemsdev/pi-first-worker@694ddb114ad39604dac4d83cd4948d00fa77910c`

> Code review: `pi-simplify` in [Code Review](#code-review). Browser tools: [Browser Automation](#browser-automation).

---

### Persistent Memory

Persistent memory packages for retaining information across sessions.

- 🔥 [pi-hermes-memory](https://github.com/chandra447/pi-hermes-memory) - Persistent memory + session search + secret scanning. SQLite FTS5 search, auto-consolidation, 368 tests. `pi install npm:pi-hermes-memory`
- [pi-memory](https://github.com/jayzeng/pi-memory) - Plain-markdown long-term memory plus daily log and scratchpad, with optional qmd semantic search. Do not confuse with `@samfp/pi-memory`. `pi install npm:pi-memory`
- [gentle-engram](https://pi.dev/packages/gentle-engram) - Local or cloud-based brain shared across sessions, compactions, and MCP agents. `pi install npm:gentle-engram`
- [@samfp/pi-memory](https://pi.dev/packages/@samfp/pi-memory) - Learns corrections, preferences, and patterns from sessions and injects them into future conversations. `pi install npm:@samfp/pi-memory`
- [pi-memory-honcho](https://github.com/acsezen/pi-memory-honcho) - Honcho-backed persistent memory with cross-workspace memory sharing. `pi install npm:pi-memory-honcho`
- [pi-mate-companion](https://github.com/m-rui001/pi-mate-companion) - Companion-style persistent memory where nothing is filed automatically: the model chooses what survives with `remember`/`ponder`, strength decays over real elapsed time per ACT-R, recall reinforces it, and sleep consolidates. MIT. `pi install npm:@m-rui/pi-mate-companion`
- [pi-agent-journal](https://github.com/zirkelc/agent-journal) - A journal the agent writes on its own: one small markdown file with frontmatter per milestone, found again with `ls` and `grep`. Runs locally and makes no network requests. MIT. `pi install npm:pi-agent-journal`
- [@cooocy/pi-catin-memory](https://github.com/cooocy/pi-extensions/tree/main/pi-catin-memory) - Store Markdown notes by launch directory. The model sees an index and can read notes on demand. Different paths can share notes, so keep secrets out. By [cooocy](https://github.com/cooocy). `pi install npm:@cooocy/pi-catin-memory`
- [Memory Cloud](https://github.com/DomiAi2026/memory-cloud) - Sign in to share memories across devices and agents using a CLI skill and Pi extension. Sync uploads server-readable conversations without automatic secret redaction. You can exclude folders, revoke devices or delete memories on the web.

---

### Context Management

Context management packages for optimizing token usage.

- [pi-jev-skill-picker](https://github.com/safzanpirani/pi-jev-skill-picker) - Replaces the full per-turn skill catalog with on-demand discovery and loading through `skill_search` and `skill_load`. Jev ranking requires a TypeSafe key; missing keys or failures across all requests return lexical candidates. `pi install git:github.com/safzanpirani/pi-jev-skill-picker`
- [pi-fast-jev-compaction](https://github.com/QuentinDanblon/pi-fast-jev-compaction) - Jev scores old tool calls/results for per-request pruning while preserving session history. Requires a TypeSafe key; install this Git repository because the same-name npm package belongs to another author. `pi install git:github.com/QuentinDanblon/pi-fast-jev-compaction`
- 🔥 [context-mode](https://pi.dev/packages/context-mode) - MCP plugin that saves 98% of context window with sandboxed code execution and FTS5 knowledge base. `pi install npm:context-mode`
- [pi-trim](https://github.com/zhexusun10/pi-trim) - Removes recognized Pi identity and documentation boilerplate from system messages in memory, preserving tools and project instructions. Inspect changes with `/pi-trim status` and `/pi-trim diff`. By [zhexusun10](https://github.com/zhexusun10). `pi install npm:pi-trim`
- [pi-context-prune](https://github.com/championswimmer/pi-context-prune) - Summarizes completed tool call batches and prunes raw output from LLM context. 5 pruning modes. `pi install npm:pi-context-prune`
- [pi-context-kit](https://github.com/HugoLopes45/pi-context-kit) - Above the compaction threshold, replaces stale file reads and prunes old tool outputs into one-line notices, prepares the handoff note in the background, and finds the original text again with `recall`. MIT. `pi install npm:pi-context-kit`
- [pi-protokoll](https://github.com/sebion7125/pi-protokoll) - Replaces Pi's compaction for long sessions: the model writes a short protocol per turn (result, decisions, files, open items, rules), and at compaction the summary is assembled mostly by code in tiers (recent turns verbatim, older turns as message plus protocol, oldest as an index) with fixed token budgets; older turns stay reachable through lookup tools. Built for local models; an afterwards-only mode keeps instructions out of the system prompt. By [sebion7125](https://github.com/sebion7125). MIT. `pi install npm:pi-protokoll`
- [pi-cache-graph](https://github.com/championswimmer/pi-cache-graph) - Real-time graphical display of provider prefix cache hits and misses. `pi install npm:pi-cache-graph`
- [pi-lean-ctx](https://pi.dev/packages/pi-lean-ctx) - Routes commands through lean-ctx CLI to save tokens. `pi install npm:pi-lean-ctx`
- [@hypabolic/pi-hypa](https://github.com/Hypabolic/Hypa) - Deterministic local compression of noisy command output (git / docker / kubectl, etc.) before it hits context. `pi install npm:@hypabolic/pi-hypa`
- [@spinejit/pi-spinejit](https://github.com/GhabiX/spine-plugin) - Subtask-tree context management for Pi: maintains a persistent SpineTree via `spine_open`, `spine_close`, `spine_next`, and `spine_spawn`, folds closed subtasks into submitted memories while keeping active work and prefix cache intact, and provides an interactive `/spine-tree` browser. By [GhabiX](https://github.com/GhabiX). Apache-2.0. `pi install npm:@spinejit/pi-spinejit`
- [pi-compaction-recall](https://github.com/shttty/compaction-recall) - Recovers details from compacted conversations on the current branch (`history_recall`, `history_grep`, `history_expand`) without replacing the host's own compaction. Runs in-memory SQLite FTS5 inside a Node worker with English stemming, CJK bigram indexing, exact dotted-string matching, and jieba-guided automatic hints recorded once per user message to preserve prompt caching; supports Pi and OMP. By [shttty](https://github.com/shttty). MIT. `pi install npm:pi-compaction-recall`
- [pi-session-awareness](https://github.com/wxofli/pi-session-awareness) - Adds the current session ID and JSONL path to the system prompt for lookup after compaction. It reads no transcript and adds no tools. Your model provider sees the ID and path, which may reveal user or project names. By [wxofli](https://github.com/wxofli). `pi install git:github.com/wxofli/pi-session-awareness@v0.1.0`
- [cachescope](https://github.com/TranHoaiPhu/cachescope) - Inspect Pi session logs offline to estimate the causes and costs of prompt cache misses. Compare simulated costs of 5-minute and 1-hour caching for Anthropic models with tiered pricing. By [TranHoaiPhu](https://github.com/TranHoaiPhu). `pi install npm:cachescope`
- [context-loom](https://github.com/yanhuojiyusheng/context-loom) - Inspect Pi requests, token usage, cache hits and estimated costs, and edit context for later requests. The proxy listens only on `127.0.0.1` and forwards requests to your model provider. It discards auth headers but stores request and response bodies locally, which may include secrets. Requires Node.js 24+. Source-available under MITNC-1.0. By [yanhuojiyusheng](https://github.com/yanhuojiyusheng). `pi install npm:context-loom`
- [unbloat](https://github.com/GaryChen21/unbloat) - Zero-dependency local context firewall and Agent Skill that folds large logs, diffs, JSON, and test outputs into line-indexed digests while keeping every original UTF-8 byte in a local vault for verbatim unfold, with a 5-minute prompt-cache TTL break-even scheduler. By [GaryChen21](https://github.com/GaryChen21). MIT. `pi install git:github.com/GaryChen21/unbloat`


### Loop Engineering

Loop engineering packages.

- [@gintasz/pi-neuralyzer](https://github.com/gintasz/neuralyzer) - Allows the agent to wipe its own session context and re-run the first message. Easier Ralph loop engineering. `pi install npm:@gintasz/pi-neuralyzer`

---

### Code Review

Code review packages for improving code quality.

- 🔥 [@plannotator/pi-extension](https://pi.dev/packages/@plannotator/pi-extension) - Interactive plan review and annotation with code/PR markup support. `pi install npm:@plannotator/pi-extension`
- 🔥 [pi-simplify](https://pi.dev/packages/pi-simplify) - Reviews code for clarity, consistency, and maintainability. `pi install npm:pi-simplify`
- [review](https://github.com/mitsuhiko/agent-stuff) - Code review command (worktrees, PR-style diffs, commits, custom instructions). `pi install git:github.com/mitsuhiko/agent-stuff`
- [@juicesharp/rpiv-advisor](https://github.com/juicesharp/rpiv-mono) - Model can request a second opinion from a stronger review model before taking action. `pi install npm:@juicesharp/rpiv-advisor`
- [pi-ext/review](https://github.com/tomsej/pi-ext) - Multi-mode code review (GitHub PR, branch diff, uncommitted changes). `pi install git:github.com/tomsej/pi-ext`
- [@accodev/pullywog](https://github.com/accodev/pullywog) - Track GitHub PRs and issues in Pi, approve PRs manually or rerun failed checks. Requires an authenticated GitHub CLI. Hover cards need full-screen mode. By [accodev](https://github.com/accodev). `pi install npm:@accodev/pullywog`
- [claudexor](https://github.com/razzant/claudexor) - With the Skill enabled, Pi may send approved diffs to another agent for a read-only second opinion during code review. Other MCP tools can edit files. Requires built-in MCP, a configured Claudexor CLI and an agent account. Reviews use provider quota and may incur charges. Pi integration by Ouroboros. `pi install npm:claudexor`

---

### Task Management

Task management and goal tracking packages.

- 🔥 [@juicesharp/rpiv-todo](https://github.com/juicesharp/rpiv-mono) - Model todo list with real-time overlay, 4-state machine, and dependency tracking. `pi install npm:@juicesharp/rpiv-todo`
- [@tintinweb/pi-tasks](https://github.com/tintinweb/pi-tasks) - Claude Code-style task tools, dependency DAG, and file-locked lists shared across sessions. `pi install npm:@tintinweb/pi-tasks`
- [@mjasnikovs/pi-task](https://github.com/mjasnikovs/pi-task) - Deterministic staged orchestration for local models (refine→research→grill→compose→critique) with crash-safe on-disk state. `pi install npm:@mjasnikovs/pi-task`
- 🔥 [gentle-pi](https://pi.dev/packages/gentle-pi) - Transforms Pi into an advanced architecture development tool with SDD/OpenSpec and strict TDD. `pi install npm:gentle-pi`
- [@narumitw/pi-goal](https://github.com/narumiruna/pi-extensions) - `/goal` mode that keeps the agent working until the task is complete. `pi install npm:@narumitw/pi-goal`
- [@juicesharp/rpiv-workflow](https://pi.dev/packages/@juicesharp/rpiv-workflow) - Chains skills into typed multi-stage pipelines with `/wf` command. `pi install npm:@juicesharp/rpiv-workflow`
- [goal](https://github.com/mitsuhiko/agent-stuff) - Persistent goal tracking with state control and model tools. `pi install git:github.com/mitsuhiko/agent-stuff`
- [@mrq/pi-goal](https://github.com/mrq1911/pi-goal) - `/goal` that keeps the agent working until a reviewer, the same model asked over the same conversation, finds the objective met from the evidence alone; adds nothing to the system prompt or tools. `pi install npm:@mrq/pi-goal`
- [@narumitw/pi-sync](https://github.com/narumiruna/pi-extensions) - Sync Pi settings, skills, themes, and extensions via Git, WebDAV, Cloudflare R2, or S3. `pi install npm:@narumitw/pi-sync`
- [pi-agent-flow](https://pi.dev/packages/pi-agent-flow) - Agent workflow orchestration tool. `pi install npm:pi-agent-flow`
- [@gonrocca/zero-pi](https://pi.dev/packages/@gonrocca/zero-pi) - Spec-driven development workflow (explore→plan→build→verify). `pi install npm:@gonrocca/zero-pi`
- [@narumitw/pi-worktree](https://github.com/narumiruna/pi-extensions) - Interactive Git worktrees: create, switch, remove, and move the Pi session into the new workspace. `pi install npm:@narumitw/pi-worktree`
- [@dinglz/pi-worktree](https://github.com/dingdinglz/pi-worktree) - Git worktree workflows for Pi with verified PR publishing and resumable merges back to the original checkout. `pi install npm:@dinglz/pi-worktree`
- [YYLO](https://github.com/yylo-dev/yylo) - Command-line orchestrator for coding agents that drives Pi as a subagent (`yy pi` / `--subagent pi`, supports `.pi/skills`): typed task lifecycle, dedicated branch/worktree per task, independent pre-merge validation, hash-linked receipts. Standalone CLI, not a Pi package. `npm install --global @yylo/cli`
- [@aholbreich/pi-tl](https://github.com/aholbreich/pi-tl) - Share a Git task board in `.tl/` with Pi and let the agent claim and update tasks. On Bun, avoid concurrent writes from the tl CLI. By [aholbreich](https://github.com/aholbreich). `pi install npm:@aholbreich/pi-tl`
- [pi-binder](https://github.com/andykog/pi-binder) - Tracks plans, review findings, checks and decisions locally per session. Browse them with `/binder`. Attachments are moved into storage by default, with a copy option. Requires Node.js 22.19 or later. By [andykog](https://github.com/andykog). `pi install npm:pi-binder`

---

### Plan Mode

Pi core does not ship plan mode — add a read-only planning extension.

- 🔥 [@narumitw/pi-plan-mode](https://github.com/narumiruna/pi-extensions) - Codex-style read-only `/plan`: explore, clarify, and produce an implementation-ready plan before mutating code. `pi install npm:@narumitw/pi-plan-mode`

---

### Background Tasks

Long-running processes that do not block the main conversation.

- [@aliou/pi-processes](https://github.com/aliou/pi-processes) - Background processes that do not block the session: dev servers, test watchers, logs, with a `/ps` panel. `pi install npm:@aliou/pi-processes`
- [@spinejit/pi-background-job](https://github.com/GhabiX/pi-background-job) - Background jobs and stdout line monitors (`background_job` and `monitor` tools) whose exits and filtered log events wake the agent without polling. By [GhabiX](https://github.com/GhabiX). Apache-2.0. `pi install npm:@spinejit/pi-background-job`
- [pi-async-shell](https://github.com/Zhuocheng-Lang/pi-async-shell) - Run background jobs on Linux and macOS, reattach to workspace processes across sessions and search logs on disk. Requires Node.js 22.24 or later. Interactive PTY input also requires `node-pty`. By [Zhuocheng-Lang](https://github.com/Zhuocheng-Lang). `pi install npm:pi-async-shell`

---

### Browser Automation

Browser automation packages.

- 🔥 [pi-chrome](https://pi.dev/packages/pi-chrome) - Uses your already-logged-in Chrome profile. `pi install npm:pi-chrome`
- 🔥 [pi-agent-browser-native](https://github.com/fitchmultz/pi-agent-browser-native) - Exposes agent-browser as native tools with compact page snapshots, interactive references, and screenshots. `pi install npm:pi-agent-browser-native`
- [@narumitw/pi-chrome-devtools](https://github.com/narumiruna/pi-extensions) - Native Chrome DevTools Protocol tools. `pi install npm:@narumitw/pi-chrome-devtools`
- [betterwright](https://github.com/BetterWright/betterwright) - Persistent, policy-guarded Playwright: network policy, credential vault, and attested screenshots. `pi install npm:betterwright`
- [pi-lightpanda](https://github.com/tonyputi/pi-lightpanda) - Lightpanda-backed headless browser tools for Pi, with CDP navigation, page interaction, and structured extraction. No graphical rendering or screenshots. By [tonyputi](https://github.com/tonyputi). `pi install npm:pi-lightpanda`

---

### Communication & Collaboration

Communication and collaboration packages.

- 🔥 [pi-crew](https://pi.dev/packages/pi-crew) - Coordinated AI teams, workflows, worktrees, and async task orchestration. `pi install npm:pi-crew`
- [pi-intercom](https://pi.dev/packages/pi-intercom) - Subagents can request decisions from the parent session. `pi install npm:pi-intercom`
- [@cryptolibertus/pi-peer](https://pi.dev/packages/@cryptolibertus/pi-peer) - Local Pi-to-Pi peer messaging, slash commands, tools, and runtime transport. `pi install npm:@cryptolibertus/pi-peer`
- [@llblab/pi-telegram](https://pi.dev/packages/@llblab/pi-telegram) - Telegram runtime adapter. `pi install npm:@llblab/pi-telegram`
- [agent-comms](https://pi.dev/packages/agent-comms) - LLM agent cross-harness communication mesh — rooms, DMs, presence. `pi install npm:agent-comms`
- [agentswarm-pi](https://github.com/andrewsiah/agentswarm-pi) - Explicitly invoked Pi skill that reads live agentswarm.space guides, finds public tasks and submits results to the service. May require registration and stored credentials during use. By [andrewsiah](https://github.com/andrewsiah). `pi install git:github.com/andrewsiah/agentswarm-pi@v1.0.0`

---

### Utilities

Other utility packages.

- [pi-jev-router (win4r)](https://github.com/win4r/pi-jev-router) - Routes tasks across configured Pi models. Defaults to shadow mode that only records recommendations, with Jev network judgments disabled. Configure models with `/route init`, then configure a TypeSafe key and use `/route jev on` to enable Jev. Requires Node 22.19+ and Pi 0.84.2–0.86.x. `pi install git:github.com/win4r/pi-jev-router`
- [pi-jev-model-router](https://github.com/da-vinci-noob/pi-jev-model-router) - Routes prompts across authenticated Pi models using Jev task judgments, budget policy, and cache-aware switching. Requires a TypeSafe key; budget caps change routing rather than stop spending. `pi install npm:pi-jev-model-router`
- [tibo-rush](https://github.com/happyfeetw/tibo-rush) - One `/tibo-rush` command switches the model, thinking level and service tier of every connected session, and `off` restores each session's original setup. Also works in Oh My Pi; role and sub-agent routing are OMP-only. `pi install npm:tibo-rush`
- 🔥 [@juicesharp/rpiv-ask-user-question](https://github.com/juicesharp/rpiv-mono) - Interactive ask_user tool with searchable split-pane selection UI, multi-select, and free input. `pi install npm:@juicesharp/rpiv-ask-user-question`
- 🔥 [pi-markdown-preview](https://pi.dev/packages/pi-markdown-preview) - Renders markdown + LaTeX previews with terminal, browser, and PDF output. `pi install npm:pi-markdown-preview`
- 🔥 [pi-studio](https://pi.dev/packages/pi-studio) - Dual-pane browser workspace with prompt/response editing, annotations, and live preview. `pi install npm:pi-studio`
- [pi-ask-user](https://pi.dev/packages/pi-ask-user) - Interactive ask_user tool. `pi install npm:pi-ask-user`
- [@gagansd/pi-ask](https://github.com/GaganSD/coding-agent-toolkit/tree/main/pi-ask) - Interactive `ask_user` forms with single-select, multi-select, and free-text answers. In Pi’s terminal UI, background questions let the agent keep working while it waits. Answers, notes, and unfinished drafts are saved in the Pi session file. Requires Pi 1.0+. By [GaganSD](https://github.com/GaganSD). MIT. `pi install npm:@gagansd/pi-ask`
- [@code-yeongyu/pi-rules](https://github.com/code-yeongyu/pi-rules) - Auto-discovers rule files like .claude/rules, .cursor/rules, AGENTS.md, etc. `pi install git:github.com/code-yeongyu/pi-rules`
- [@ravan08/pi-langfuse](https://github.com/saravananravi08/pi-langfuse-extension) - Langfuse observability, tracking tokens, cost, model, and tool calls. `pi install npm:@ravan08/pi-langfuse`
- [pi-venice](https://github.com/tunnckoCore/pi-venice) - Venice.AI extension supporting text/image/video models. `pi install npm:pi-venice`
- [@juicesharp/rpiv-i18n](https://pi.dev/packages/@juicesharp/rpiv-i18n) - Localization foundation for rpiv-* extensions. `pi install npm:@juicesharp/rpiv-i18n`
- [@a5c-ai/babysitter-pi](https://pi.dev/packages/@a5c-ai/babysitter-pi) - AI babysitter extension. `pi install npm:@a5c-ai/babysitter-pi`
- [@narumitw/pi-usage](https://github.com/narumiruna/pi-extensions) - `/usage` for the current Codex / Copilot / OpenRouter account limits. `pi install npm:@narumitw/pi-usage`
- [@narumitw/pi-accounts](https://github.com/narumiruna/pi-extensions) - `/account` to switch Codex / Anthropic / Copilot OAuth accounts. `pi install npm:@narumitw/pi-accounts`
- [pi-claude-marketplace](https://github.com/acolomba/pi-claude-marketplace) - Install commands, skills, agents, partial hooks, and MCP from Claude plugin marketplaces. `pi install npm:pi-claude-marketplace`
- [antiburn](https://github.com/antiburn/antiburn) - Local desktop app (macOS, Windows, Linux) that reads Pi sessions and checks them for common causes of token burn: sessions too deep, premium models in subagents, broken caching, and unused MCPs, skills, and tools. Also reads Claude Code, Codex, Cursor, and other agent sessions. Standalone app, not a Pi package.
- [pi-attachments (qddfxp)](https://github.com/qddfxp/pi-attachments) - Turns dropped or pasted file paths into real attachments: images inlined (resizing left to pi core), other files listed under `[Attached files]` for the model to read on demand; clipboard files, long-paste collapsing, `/attach` picker and `/attachments` queue. Your wording is rewritten only when the message is nothing but paths. `pi install npm:pi-attachments`
- [@spinejit/pi-timeout-policy](https://github.com/GhabiX/pi-timeout-policy) - Unified timeout policy for Pi's foreground tools (`bash`, `grep`, `find`): defaults unset calls to 60s, caps foreground timeouts at 2h, and adds timeout support to `grep` and `find`. By [GhabiX](https://github.com/GhabiX). Apache-2.0. `pi install npm:@spinejit/pi-timeout-policy`
- [pi-plan-limits](https://github.com/bishalr0y/pi-plan-limits) - Show plan limits, reset times and warnings. Quota checks contact providers. Session usage is calculated locally. The `/usage` command may conflict with other extensions that register it. By [bishalr0y](https://github.com/bishalr0y). `pi install npm:pi-plan-limits`
- [linkbunny-agent-skill](https://github.com/hboon/linkbunny-agent-skill) - Use `/skill:linkbunny` to plan nofollow link exchanges for sites you control. LinkBunny receives URLs, anchor text and placement details. Direct API use requires an account and private token. Review edits and publication yourself. The Skill does not enforce approval. The first exchange for one site is free, then paid. By [hboon](https://github.com/hboon). MIT-0. `pi install git:github.com/hboon/linkbunny-agent-skill`
- [pi-droprouter](https://github.com/JaredStivala/pi-droprouter) - Provider for DropRouter, a paid API with a prepaid balance. `/model` shows its live list of tool-capable models with context limits, thinking levels and prices. Needs a DropRouter key. DropRouter forwards messages, tool definitions, tool results and images to third-party model providers. By [JaredStivala](https://github.com/JaredStivala). `pi install git:github.com/JaredStivala/pi-droprouter`

---

### Package Collections

Curated package collections and suites — install multiple tools at once.

- 🔥 [@narumitw/pi-extensions](https://github.com/narumiruna/pi-extensions) - Monorepo grouped as Coding / Browser / Workflow / Accounts / Observability (statusline, plan-mode, worktree, usage, lsp, firecrawl, goal, subagents, sync, etc.). `pi install git:github.com/narumiruna/pi-extensions`
- 🔥 [@juicesharp/rpiv-pi](https://github.com/juicesharp/rpiv-mono) - Pipeline system (research→design→plan→implement→validate), plus optional voice, warp, and args packages. `pi install npm:@juicesharp/rpiv-pi`
- [mitsuhiko/agent-stuff](https://github.com/mitsuhiko/agent-stuff) - Armin Ronacher's 15+ extension collection (review, btw, goal, whimsical, notify, todos, etc.). `pi install git:github.com/mitsuhiko/agent-stuff`
- [tomsej/pi-ext](https://github.com/tomsej/pi-ext) - Comprehensive UI and workflow tools (leader-key, telescope, powerline footer, semantic git, etc.). `pi install git:github.com/tomsej/pi-ext`
- [code-yeongyu/senpi](https://github.com/code-yeongyu/senpi) - 15+ extensions ported from OMO (lsp-client, ast-grep, websearch, sandbox, etc.). `pi install git:github.com/code-yeongyu/senpi`
- [jayshah5696/pi-agent-extensions](https://github.com/jayshah5696/pi-agent-extensions) - 15+ extension collection (sessions, ask_user, handoff, powerline-footer, etc.). `pi install git:github.com/jayshah5696/pi-agent-extensions`
- [pi-toolbox](https://www.npmjs.com/package/pi-toolbox) - Comprehensive toolkit with 17 extensions + 11 themes + skills and agent orchestration templates. `pi install npm:pi-toolbox`
- [pi-workstation](https://github.com/marv1nnnnn/pi-workstation) - 9 handcrafted themes (avant-garde theatre, cyberpunk, Hokusai style, etc.) + extensions. `pi install npm:pi-workstation`
- [@craftos/agent-app-pi](https://github.com/CraftOS-dev/Agent-App/tree/main/harness-plugins/pi) - Build, modify and operate full-stack apps with `/agent-app` and six skills. First run `npm i -g agent-app-framework`. The extension registers Pi in the local bridge config on load. Enable the bridge only for trusted apps, as it lets them run commands through Pi unattended. `pi install npm:@craftos/agent-app-pi`

---

## Themes

### Dark Themes

Curated dark themes for comfortable long coding sessions.

- 🔥 [pi-tokyo-night](https://github.com/MitoroMisaka/pi-tokyo-night) - Deep navy background with Tokyo blue accents, includes custom ASCII art header extension. `pi install npm:pi-tokyo-night`
- 🔥 [@sherif-fanous/pi-catppuccin](https://github.com/sherif-fanous/pi-catppuccin) - Catppuccin Mocha dark variant with soft, warm pastel tones. `pi install npm:@sherif-fanous/pi-catppuccin`
- 🔥 [pi-themes-rose-pine](https://github.com/samfoy/pi-rose-pine) - Original Rosé Pine dark variant with soft pastel rose tones. `pi install npm:pi-themes-rose-pine`
- 🔥 [pi-theme-synthwave-84](https://github.com/robzolkos/pi-theme-synthwave-84) - Neon Synthwave '84 theme with 80s retro-futuristic aesthetics. `pi install npm:pi-theme-synthwave-84`
- [@eliemessiecode/pi-code-theme](https://github.com/ElieMessieCode/pi-code-theme) - Warm dark theme with burnt orange and gold accents. `pi install npm:@eliemessiecode/pi-code-theme`
- [@m64/pi-remembra-theme](https://pi.dev/packages/@m64/pi-remembra-theme) - Refined purple-blue gradient with carefully balanced text colors. `pi install npm:@m64/pi-remembra-theme`
- [@codella/pi-theme-cyberpunk](https://github.com/codella/pi-packages) - Neon cyberpunk theme with futuristic urban aesthetics. `pi install npm:@codella/pi-theme-cyberpunk`
- [@javiportillo/pi-hackerman](https://github.com/javierportillo/pi-hackerman) - Neon hacker style inspired by the Hackerman theme. `pi install npm:@javiportillo/pi-hackerman`
- [pi-theme-flexoki](https://github.com/markacianfrani/pi-theme-flexoki) - Flexoki dark theme inspired by analog ink and warm paper. `pi install npm:pi-theme-flexoki`
- [pi-digital-rust-theme](https://pi.dev/packages/pi-digital-rust-theme) - Warm tech-dystopian palette inspired by damaged hardware. `pi install npm:pi-digital-rust-theme`
- [@gravewhisper/pi-theme-monokai-classic](https://pi.dev/packages/@gravewhisper/pi-theme-monokai-classic) - Monokai Classic with softer borders and balanced code colors. `pi install npm:@gravewhisper/pi-theme-monokai-classic`
- [pi-cursor-theme](https://github.com/dkmnx/pi-cursor-theme) - Dark theme inspired by the Cursor IDE. `pi install npm:pi-cursor-theme`
- [@baretread/pi-forge](https://pi.dev/packages/@baretread/pi-forge) - Matte graphite and molten copper Forge theme. `pi install npm:@baretread/pi-forge`
- [@codella/pi-theme-candy](https://github.com/codella/pi-packages) - Bright neon candy theme. `pi install npm:@codella/pi-theme-candy`

---

### Light Themes

Light themes for bright environments.

- 🔥 [@sherif-fanous/pi-catppuccin](https://github.com/sherif-fanous/pi-catppuccin) - Catppuccin Latte light variant with creamy background. `pi install npm:@sherif-fanous/pi-catppuccin`
- [pi-themes-rose-pine](https://github.com/samfoy/pi-rose-pine) - Rosé Pine Dawn light variant with paper-like calm elegance. `pi install npm:pi-themes-rose-pine`
- [pi-theme-flexoki](https://github.com/markacianfrani/pi-theme-flexoki) - Flexoki light theme with ink-on-paper feel. `pi install npm:pi-theme-flexoki`

---

### Theme Packs

Theme collection packs — install multiple color schemes at once.

- 🔥 [@spences10/pi-themes](https://github.com/spences10/my-pi) - 11 themes: Catppuccin Mocha, Dracula, Gruvbox Dark, Night Owl, Neon Noir, Nord, Rosé Pine, Tokyo Night, and more. `pi install npm:@spences10/pi-themes`
- 🔥 [@victor-software-house/pi-curated-themes](https://github.com/victor-software-house/pi-curated-themes) - Massive 65-theme collection adapted from iTerm2: Adventure, Aura, Catppuccin, Dracula+, Everforest, Gruvbox, Jellybeans, Kanagawa, Nord, Tomorrow Night, and more. `pi install npm:@victor-software-house/pi-curated-themes`
- [@ifi/oh-pi-themes](https://pi.dev/packages/@ifi/oh-pi-themes) - 6 themes: Catppuccin Mocha, Cyberpunk, Gruvbox Dark, Nord, Tokyo Night. `pi install npm:@ifi/oh-pi-themes`
- [hasit/pi-community-themes](https://github.com/hasit/pi-community-themes) - Community curated: atom-one, catppuccin (4 variants), dracula, gruvbox (6 variants), nord, solarized. `pi install git:github.com/hasit/pi-community-themes`
- [@smoose/pi-themes](https://github.com/smoosex/pi-themes) - Light/dark pairing toggle: Everforest, Tundra, Rosé Pine, OneDark, Gruvbox, and more. `pi install npm:@smoose/pi-themes`
- [my-pi-themes](https://pi.dev/packages/my-pi-themes) - 14 themes: monokai-pro, onedark-pro, tokyo-dark, e-ink/e-ink-dark, gruvbox-light, and more. `pi install npm:my-pi-themes`
- [@matyah00/openpi](https://github.com/heyhuynhgiabuu/openpi) - 11 bundled themes + multi-agent orchestration. `pi install npm:@matyah00/openpi`
- [knurl-theme/pi](https://github.com/knurl-theme/pi) - Four mid-century modern themes for Pi by [campfireshuffle](https://github.com/campfireshuffle). Poster, Brass, Enamel and Patina each have light and dark versions. Switch themes in `/settings`. `pi install git:github.com/knurl-theme/pi`

> Also listed under [Package Collections](#package-collections): [pi-toolbox](https://www.npmjs.com/package/pi-toolbox).

---

### Featured Themes

Featured themes with unique design concepts and purposes.

- 🔥 [pi-kanagawa](https://www.npmjs.com/package/pi-kanagawa) - Community theme published by williy_cole, inspired by Hokusai's "The Great Wave off Kanagawa", with deep blue and warm gold, wave animations, and git branch widgets. `pi install npm:pi-kanagawa`
- [pi-terminal-theme](https://github.com/mavam/pi-terminal-theme) - Uses ANSI 0-15 colors, letting the terminal provide the actual colors. `pi install npm:pi-terminal-theme`
- [pi-ansi-themes](https://github.com/leblancfg/pi-ansi-themes) - Standard 16-color ANSI themes to avoid conflicts with terminal themes. `pi install git:github.com/leblancfg/pi-ansi-themes`
- [my-pi-themes/e-ink](https://pi.dev/packages/my-pi-themes) - E-ink friendly theme with high contrast and low color. `pi install npm:my-pi-themes`
- [pi-peacock](https://pi.dev/packages/pi-peacock) - Peacock-style workspace coloring for unique color identity per workspace. `pi install npm:pi-peacock`
- [@codella/pi-theme-christmas](https://pi.dev/packages/@codella/pi-theme-christmas) - Festive Christmas theme. `pi install npm:@codella/pi-theme-christmas`
- [@codella/pi-theme-grayscale](https://pi.dev/packages/@codella/pi-theme-grayscale) - Minimal grayscale theme. `pi install npm:@codella/pi-theme-grayscale`
- [@taterdoge/pi-ayu](https://pi.dev/packages/@taterdoge/pi-ayu) - Ayu-inspired dark and light themes. `pi install npm:@taterdoge/pi-ayu`

> Also listed under [Package Collections](#package-collections): [pi-workstation](https://github.com/marv1nnnnn/pi-workstation).

---

### Theme Tools

Theme tools and utility packages.

- 🔥 [@sherif-fanous/pi-theme-sync](https://github.com/sherif-fanous/pi-theme-sync) - Auto-syncs Pi theme with terminal or OS appearance, supporting DEC mode 2031 real-time notifications. `pi install npm:@sherif-fanous/pi-theme-sync`
- [pi-theme-switcher](https://github.com/milanglacier/pi-theme-switcher) - Automatically switches between light and dark themes based on environment variables, THEME_MODE, or time of day. `pi install npm:pi-theme-switcher`
- [pi-theme-flip](https://github.com/adstastic/pi-theme-flip) - Adds a command to toggle between light and dark themes. `pi install npm:pi-theme-flip`
- [pi-system-theme](https://pi.dev/packages/pi-system-theme) - Syncs Pi theme with macOS light/dark appearance. `pi install npm:pi-system-theme`
- [pi-macos-theme-sync](https://pi.dev/packages/pi-macos-theme-sync) - macOS theme sync without polling. `pi install npm:pi-macos-theme-sync`
- [@ogulcancelik/pi-ghostty-theme-sync](https://github.com/ogulcancelik/pi-extensions) - Syncs Pi theme with Ghostty terminal colors. `pi install npm:@ogulcancelik/pi-ghostty-theme-sync`

---

### Editor Integration

Editor integration packages for embedding Pi into IDEs.

- [pi-acp](https://github.com/svkozak/pi-acp) - Pi's ACP (Agent Client Protocol) adapter, bridging to editors like Zed. `npm install -g pi-acp`
- [VS Code Pi Chat Provider](https://marketplace.visualstudio.com/items?itemName=tintinweb.vscode-pi-model-chat-provider) - VS Code language model chat provider integration.
- [pi-vscode-extension](https://github.com/Zetaphor/pi-vscode-extension) - Embeds Pi as a VS Code extension. `pi install git:github.com/Zetaphor/pi-vscode-extension`
- [pi-ide-context](https://github.com/Andy8647/pi-ide-context) - Injects the open file, cursor position and selection from Neovim / VS Code / Obsidian into Pi's context, so you stop restating which file to edit; a selection only injects while fresh (60s). `pi install npm:pi-ide-context`

> Zed editor natively supports Pi via the ACP Registry: configure `"agent_servers": { "pi-acp": { "type": "registry" } }`.


## Built on Pi Durable

Projects whose own source code runs on [Pi Durable](https://earendil.com/posts/pi-durable/), Earendil's experimental durable harness. Most are standalone apps or libraries rather than Pi packages. See the [Pi Durable topic](https://piindex.dev/topics/pi-durable/) for setup notes and data boundaries.

> pi-fabric (Subagents), webfox (Web Access & Search), and pi-durabletask-mcp (MCP Adapter) also run on Pi Durable and are listed under Packages.

- [Elflodge](https://github.com/elflodge/elflodge) - Open-source Pi batch platform. Run hundreds of sandboxed agents unattended on your own machine without renting a fleet of hosted sandboxes. Submit batches and collect structured results through one job API. Pi Durable journals let jobs resume after a restart. Start with Docker: `npx elflodge stack start`.
- [Pots](https://github.com/Crokily/pi-durable-bot) - Self-host a Pi Durable assistant for WeChat and Feishu with SQLite sessions. Requires Node.js 24+ and, on Windows, Git for Windows. Run `pots init` to set up the background service. The agent can access local files and the shell. By [Crokily](https://github.com/Crokily). `npm install -g pi-durable-bot`
- [pi-pocket](https://github.com/TannerMidd/pi-pocket) - Self-hosted, mobile-first multiplayer web app for Pi agents: shared live sessions, steering and queues, forks into git worktrees, schedules and approvals. One Pi Durable harness keeps every session in a single SQLite file. Install from a Git checkout.
- [oppi](https://github.com/duh17/oppi) - iPhone and iPad client for Pi with a self-hosted server. Durable sessions are an experiment: enable experimental.serverDurable on the server, then turn them on in the app's experiments settings. `npm install -g oppi-server`
- [pi-imessage](https://github.com/daya0576/pi-imessage) - Self-hosted iMessage bot for macOS with a Durable conversation per chat, scheduled tasks, memory and a small web UI. The npm release 0.0.43 predates the Pi Durable migration; build from source for the Durable version.
- [@geminixiang/mikan](https://github.com/geminixiang/mikan) - Self-hosted team agent for Slack, Telegram, Discord and GitHub: each channel or DM gets its own sandboxed workspace and every conversation runs as a Durable session. `npm install -g @geminixiang/mikan`
- [ha-pi-durable (Hearth Pi)](https://github.com/cosmyo/ha-pi-durable) - Experimental Home Assistant app: a Durable agent that reads only scoped entities, needs human approval for light and switch actions, and never replays interrupted calls after a crash. Technical preview.
- [Cloudflare Agents SDK](https://github.com/cloudflare/agents) - The agents/harness/pi adapter runs Pi Durable inside Durable Objects and stores its state in Durable Object SQLite; Pi Durable is a peer dependency. `npm install agents`
- [@netzlabor/pi-durable-postgres](https://github.com/j-koester/pi-durable-postgres) - PostgreSQL storage backend for Pi Durable, tested against the upstream storage conformance suite. Alpha; pins Pi Durable 1.0.3. `npm install @netzlabor/pi-durable-postgres`
- [chord-postgres](https://github.com/Tctcl/chord-postgres) - Store Pi Durable sessions in PostgreSQL through the Chord store. Requires compatible versions of Chord and Pi Durable and a single writer per schema. By [Tctcl](https://github.com/Tctcl). `npm install chord-postgres`
- [@rivet-dev/pi](https://github.com/rivet-dev/agents) - Runs Pi as a durable Rivet Actor. The Pi Durable version (0.5.0) is only in the repository so far; npm 0.1.0 does not use Pi Durable yet.
- [roamgate](https://github.com/powerfooI/roamgate) - Desktop and mobile client for Herdr: control terminals, monitor coding agents and review diffs. Its built-in assistant runs on Pi Durable with SQLite storage.
- [pi-on-cf](https://github.com/harshil1712/pi-on-cf) - Experimental single-user coding agent on Cloudflare, with one Durable Object and one container workspace per session. It has no authentication; protect it with Cloudflare Access.
- [antiproton](https://github.com/botiverse/antiproton) - Multi-tenant agent runtime on Cloudflare: one Durable Object per tenant and agent, and a tool gateway that keeps credentials out of the model context. Pi Durable runs the agent inside each object.
- [sift](https://github.com/timReynolds/sift) - Multi-agent PR review as a GitHub Action: a lead reviewer and specialists inspect code in Docker workspaces, with a SQLite snapshot per PR. Trusted repositories only; fork PRs are skipped.
- [pi-durable-subagents](https://github.com/anasalqoyyum/pi-durable-subagents) - Pi extension for background subagents you can inspect, steer and recover after a restart, optionally isolated in git worktrees. `pi install git:github.com/anasalqoyyum/pi-durable-subagents`
- [@usecontextlayer/pi-durable-assistant-ui](https://github.com/usecontextlayer/pi-durable-assistant-ui) - Connect Pi Durable conversations to Assistant UI in React 19. The built-in HTTP client needs an HTTP/SSE endpoint from your app. Includes a local demo in the repository. By ContextLayer. `npm install @usecontextlayer/pi-durable-assistant-ui`
- [Gooko](https://github.com/yikZero/gooko) - Self-hosted Pi Durable assistant for coding and scheduled tasks. Conversations use local SQLite. Install the Mac app from GitHub Releases or run the server on Mac or Linux. Agents run without a sandbox and can access files, commands and logins under your account. Relevant messages, files and command output go to your model provider. Requires a subscription or API key. Provider charges may apply. By [yikZero](https://github.com/yikZero).


## Clients & SDKs

Projects that do not fork Pi's agent core. They run the Pi you already have installed and provide another interface or programmatic access: GUI, desktop, web, and TUI frontends, SDKs, and RPC wrappers. [Alternative Distributions](#alternative-distributions) ship their own forked agent core and do not need Pi installed.

- 🔥 [@jmfederico/pi-web](https://github.com/jmfederico/pi-web) - Browser control surface for Pi sessions in real workspaces; disconnecting does not kill the agent. [pi-web.dev](https://pi-web.dev/) `pi install npm:@jmfederico/pi-web`
- [pitago](https://github.com/cavaldos/pitago) - Polished terminal UI (TUI) frontend for the pi coding agent: real-time streaming chat, sidebar session/model/token stats, command palette, themes, marketplace, image-vision support. Standalone Go/Bubble Tea CLI wrapping `pi --mode rpc` — not a Pi package.
- [Pace](https://github.com/bubbleptr/pace) - Desktop GUI (early 0.y.z) for the Pi coding agent: sessions and trajectories with each turn's cost and token counts, taken from Pi's own log. Electron + React; shares `~/.pi/agent` and does not fork Pi, with the Pi runtime bundled. Install the latest Apple Silicon DMG or Linux x64 AppImage/deb from GitHub Releases.
- [Pi GPUI](https://github.com/bytesbay/pi-gpui) - Native desktop app for the Pi coding agent, written in Rust with GPUI (no Electron or webview), for macOS (Apple silicon) and Linux (beta). Runs your installed Pi over RPC, one process per open session: session tree with forks, extension questions answered inline, plugins in any language. The `pi-gpui` package adds `/gpui` to move a terminal session into the app. `brew install --cask bytesbay/tap/pi-gpui` · `pi install npm:pi-gpui`
- [pi-agent-python-sdk](https://github.com/cheenulabs/pi-agent-python-sdk) - Unofficial community Python SDK that launches the Pi CLI in RPC mode and exposes typed sync/async APIs for prompts, streaming, sessions, and RPC control. `python -m pip install pi-agent-python-sdk` · [PyPI](https://pypi.org/project/pi-agent-python-sdk/)
- [PiRC](https://github.com/pirc-dev/pirc) - Monitor and control Pi sessions on multiple Macs and Linux hosts from a phone or browser. The project documents end-to-end encryption for the hosted relay only. By [soarez](https://github.com/soarez). `pi install npm:pirc-extension`
- [Ordewell](https://github.com/ordewell/ordewell) - Open-source tool (maintainer: [ac-ciano](https://github.com/ac-ciano)) that turns one goal into an editable plan of tasks run in parallel, each on its own branch and worktree in a Git repository, for you to review and merge. Runs your installed Pi (1.5.2 or later) over RPC mode, as planner and as task runner. Standalone app (terminal, desktop, VS Code), not a Pi package. `npm install -g ordewell`
- [Orbi](https://github.com/orbi-build/orbi) - [Self-hostable](https://github.com/orbi-build/orbi/blob/main/docs/installation.mdx) GitHub Issue automation by xqliu. Label an issue `ai-ready` and Orbi runs the Pi CLI in a separate Git worktree. Another session reviews the changes against the acceptance criteria. Orbi can merge the PR after review and CI pass. Releases require a separate trigger. Pi inherits the runner’s GitHub credentials with repository write access. Remote model providers may receive task and code context and charge for usage.
- [pi-n](https://github.com/zhexusun10/pi-n) - Coding workbench by [zhexusun10](https://github.com/zhexusun10) with a bundled Pi runtime. Review diffs beside a chat or run Pi agents in parallel and pass file changes to dependent tasks. Sign in to your own model provider. [Download](https://github.com/zhexusun10/pi-n/releases/latest) the desktop app for macOS or Windows, or the local browser build for Linux.
- [Amble](https://github.com/AmbleCode/Amble) - Runs your installed Pi via `pi --mode rpc` and lets you preview web apps on your phone while the host stays online. Local network access is free. Remote access uses a paid relay or your own Tailscale setup.
- [Uncrooked](https://github.com/uncrooked/homebrew-tap) - Web feedback app by Meridian 15 Ltd. for Apple silicon Macs running macOS 15+ and Pi 1.0+. Joining Pi installs an extension. Uses the microphone, screen recording and browser automation, and can read chats and project files. Transcription runs locally. Pi sends text, screenshots, URLs and relevant code to your model provider. Ten free recordings, then US$15/month or US$99/year. `brew install --cask uncrooked/tap/uncrooked`


## Alternative Distributions

Fork/alternative distributions of Pi with enhanced out-of-the-box experiences.

- [oh-my-pi](https://github.com/can1357/oh-my-pi) - A feature-rich fork (~25.8k★) with 40+ providers, 32 built-in tools, LSP/DAP, Python runtime, and browser automation. Standalone CLI — not a Pi package. Do not confuse with the unrelated npm package `oh-my-pi` (acidsugarx). `curl -fsSL https://omp.sh/install | sh`
- [mu](https://github.com/qybaihe/mu) - Coding agent built on Pi with a judgment kernel: a small, fast judge model makes the routine calls at 40 decision points (context, command safety, done-checks, prompt-injection screening). Standalone CLI plus a desktop app, not a Pi package. `npm install -g mu-agent`


## Community Resources

Websites, catalogs, and other community resources that are not forks of Pi.

- [omp packages](https://omppackages.com) - Catalog of oh-my-pi plugins on npm, with user reports on whether each Pi package works on omp and a status badge for package READMEs. Website, not a Pi package. By [paymog](https://github.com/paymog/omp-packages).
- [Piagent](https://piagent.fyi/) - Browse Pi extensions, themes, skills and tools by use case, with getting-started guides, release notes and community news.
- [Best Pi extensions for unattended runs](https://orbi.build/blog/best-pi-extensions/) - The Orbi team tested 20 Pi extensions without a terminal or desktop session and noted which require a UI or change settings for later runs.


## Contributing

Contributions are welcome! Here's how you can help:

1. **Submit a PR** — Add new packages or resource links
2. **Report issues** — Found a broken link or inaccurate description? Open an issue
3. **Share your config** — Share your Pi configuration and favorite package combinations

### Contribution Guidelines

- Each entry should include name, link, description, and install command (where applicable)
- Organize by functional category and maintain consistent formatting
- Prefer resources with GitHub repositories or the project's own documentation
- Include author information where available
- Only label a resource as "official Pi" when its publisher and source repository support that attribution; do not infer it from installation method, scoped or unscoped names, or catalog inclusion

### Optional "Listed on Pi Index" badge

A link to [Pi Index](https://piindex.dev/) in your project README is appreciated when you want readers to find this directory. Adding the badge is purely voluntary and is not required.

Adding the badge has no effect on whether a package is listed, how it is listed, or whether it is recommended.

```markdown
[![Listed on Pi Index](https://piindex.dev/pi-index-badge.svg)](https://piindex.dev/)
```

That snippet points the badge at the Pi Index homepage. When a guide page exists for the package, point the same image at that page instead, for example `https://piindex.dev/packages/pi-web-access/`.

### npm Scope Migration Note

Official Pi core npm packages have migrated from `@mariozechner` to `@earendil-works`. The table below lists core package renames, not a naming rule for community extensions. Each extension keeps the full package name specified by its publisher.

| Old Package | New Package |
|-------------|-------------|
| `@mariozechner/pi-coding-agent` | `@earendil-works/pi-coding-agent` |
| `@mariozechner/pi-agent-core` | `@earendil-works/pi-agent-core` |
| `@mariozechner/pi-ai` | `@earendil-works/pi-ai` |
| `@mariozechner/pi-tui` | `@earendil-works/pi-tui` |

---

## License

This list is licensed under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).

> Data sourced from [pi.dev/packages](https://pi.dev/packages), GitHub, npm, and community public resources.
> Individual projects are copyright of their respective authors and follow their own license terms.

---

*Last updated: September 2026 (source attribution revised; package selection and counts are from August 2026). The Pi ecosystem is constantly evolving — check [pi.dev/packages](https://pi.dev/packages) for the latest.*
