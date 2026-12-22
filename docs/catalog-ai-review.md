# 用 DeepSeek 评估 Pi 目录投稿

在[目录审查流程](catalog-review.md)中，AI 可以帮助判断功能增量、安装步骤和权限边界。它没有写入权限。仓库默认关闭模型调用，自动合并也默认关闭。

## 首次接入

1. 将包含 [catalog-review.yml](../.github/workflows/catalog-review.yml) 和评分脚本的变更通过审查合入 `main`。`pull_request_target` 使用目标分支的规则。检查仓库已启用 GitHub Actions，并允许工作流发布提交状态。
2. 在 [DeepSeek 开放平台](https://platform.deepseek.com/api_keys) 获取 API 密钥并确认账户有可用余额。建议为本工作流单独创建一把，方便后续轮换。当前接入的是 DeepSeek 官方直连 API，模型为 `deepseek-flash`。
3. 进入 GitHub 仓库 **Settings → Secrets and variables → Actions**。在 [Secrets](https://github.com/bubbleptr/awesome-pi/settings/secrets/actions) 新建仓库密钥 `CATALOG_DEEPSEEK_API_KEY`，值为上一步的密钥。只将密钥填入 Secret，不要放在 Variables、源码或 PR 中。
4. 在 [Variables](https://github.com/bubbleptr/awesome-pi/settings/variables/actions) 新建仓库变量 `CATALOG_AI_MODE`，设为 `pilot`。保留 `CATALOG_AUTO_MERGE` 为空或 `false`。
5. 在 [Labels](https://github.com/bubbleptr/awesome-pi/labels) 创建 `catalog-recheck`。为符合下述条件的非草稿 PR 添加该标签。查看 [PR 双语评论](catalog-review.md#投稿人会看到什么)中的结论和修改建议，打开 **Pi Index / catalog → Details** 查看 AI 建议、引用、分项和队列总表。试运行不增加正式分数。

推送新提交会自动复评并更新原评论。在 `pilot` 模式下，需移除再添加 `catalog-recheck` 才会对新提交调用模型。重跑已有的标签事件也会再次调用模型。独立的 `feedback` 任务没有模型密钥，只用预设文案发布结果，不转贴模型回复或投稿原文。

## 选择模式

| `CATALOG_AI_MODE` | 调用时机 | 结果 |
| --- | --- | --- |
| 空、`off` 或其他未识别值 | 不调用 | 保留原规则 |
| `pilot` | 仅添加 `catalog-recheck` 的事件 | 展示报告，分数不变 |
| `report` | 所有符合条件的评分事件 | 展示报告，分数不变 |
| `listed` | 所有符合条件的评分事件 | 通过全部要求时，允许按静态核验计入普通收录 |

建议先对已知的合格、重复、高权限和证据不足案例进行试跑，逐项复核原文与结论。确认误判情况可接受后再使用 `report` 或 `listed`。切回 `off` 并取消进行中的任务可暂停后续调用。

## 核验与计分

每次运行只选一种评估方式。两种方式都受上面的模式和密钥设置限制，按分类和英文词汇选择最多五个同类条目作对照。

**阅读建议**适用于尚未同步主分支、格式不规范、缺少生成文件、没有标准 npm 入口或超出单文件核验范围的项目。工作流按匹配仓库的 npm 发布提交取证，否则使用公开仓库默认分支的固定提交。核实常规 Git 文件、大小和内容哈希后，读取 README 开头最多 13 KiB，或其明确链接的一份同仓库 Pi 集成说明。长文会标记为节选。模型引用须能逐字匹配，报告附固定提交和行号。无对照项时功能增量标为未知。该模式可建议补证，不能给正式审核加分，即使设置了 `listed`。

**正式静态核验**仅面向满足双语条目、生成文件、发布来源、上游 CI 和其他要求，只缺独立核验即可普通收录的 npm 扩展。必须取得对应发行版本的完整 README 和单个 JS 或 TS 扩展入口。受信任的人工核验或实测档案优先。源文件不符合要求时只给阅读建议。

模型需要分别回答四个问题。

- **Pi 接入**　文档说明了怎样的接入方式，是否与中英文描述一致？正式核验还要查入口代码实际注册的行为。
- **功能增量**　相对已有条目，增加了哪项具体能力？
- **安装步骤**　命令与前置条件能否在上游说明中核实？
- **使用边界**　是否存在联网、凭据、付费、写文件或执行命令等限制？

程序逐项校验回复格式和引文，并生成指向固定提交的行链接。如果某项缺失、格式错误或引文无法匹配，报告会标明出错字段和原因，保留其他有效项。比如，功能增量的引文过长时，报告会指出 `value.quote` 超过 180 个字符。无效项不会触发补证建议，也不会自动重试。其他有效项指出的风险仍会显示。

拒答、无法解析的 JSON、错误的顶层结构、无效对照项或包含密钥的回复会被整体丢弃。程序还会对照 npm 和源码清单，过滤额外安装脚本、运行依赖及敏感操作等情况。引用存在只能证实出处。模型可能误读上下文或受恶意指令影响，静态筛查也无法证明 npm 发布产物的全部运行行为。

仅 `listed` 模式下，四项全部通过且符合保守筛选条件时，程序才计入功能增量 10 分、安装说明 5 分和使用边界 10 分。机器公开数据最高 50 分，AI 辅助后最多 75 分。精选仍需至少 80 分及单独核验的集成测试、上游检查和独立实测档案。模型不能发出 GitHub APPROVE 或改写档案。开启 `listed` 不会开启自动合并，合并另需 `CATALOG_AUTO_MERGE=true`、受保护的 `main` 和全部原有检查。

## 数据与费用

每次符合条件的运行至多向 [DeepSeek Chat Completions](https://api-docs.deepseek.com/zh-cn/api/create-chat-completion) 发送一次请求。目标固定为 `https://api.deepseek.com/chat/completions`，不跟随重定向。发送双语条目、包名与版本、安装命令、相近条目摘要及公开证据。正式核验用完整 README（最多 6 KiB）和完整入口文件（最多 8 KiB），阅读建议用单份文档节选（最多 13 KiB）。输入数据 JSON 上限为 24 KiB，另有固定提示。原始 PR 对话、审核人身份、仓库令牌和密钥不会作为模型输入。不会安装或运行投稿包。

请求关闭思考模式和流式输出，使用 [JSON 输出](https://api-docs.deepseek.com/zh-cn/guides/json_mode)，不提供工具。输出上限为 1,500 token，超时为 45 秒。只有单条正常结束的助手回复会进入本地字段和引文校验。回复为空、被截断或服务不可用时，保留可计算的资料分并说明原因，不重试或切换到其他服务。

[DeepSeek API 费用](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)按所用模型与 token 计费。重复推送、重加标签和重新运行都可能再次计费。需要控制外部投稿产生的费用时，保留 `pilot` 并限制标签管理权限。

## 排查

| 摘要表现 | 核对项 |
| --- | --- |
| 没有 AI 栏 | 试跑模式是否新添加了标签，公开文档是否可读，是否已经有可信核验 |
| 缺少密钥 | 仓库 Secret 的名称、范围和触发模式 |
| HTTP 401 或 403 | DeepSeek API 密钥和账户权限 |
| HTTP 402 | DeepSeek 账户可用余额 |
| HTTP 429 | 请求频率与并发限制 |
| AI 回复无效 | 根据字段名查看原因。例如，阅读建议中的 `value.file` 只能是 `readme`，`value.quote` 必须来自投稿文档中的同一行。任一项无效，正式核验均不加分 |
| 证据缺失 | 对照固定版本文档，检查相关信息是否在节选之外 |

本地可运行 `cd site && bun test tests/review*.test.ts`。测试使用模拟的 GitHub、npm 和 DeepSeek 响应，不需要真实密钥。
