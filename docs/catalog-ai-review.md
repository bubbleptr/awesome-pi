# 用 DeepSeek 评估 Pi 目录投稿

在[目录审查流程](catalog-review.md)中，DeepSeek 只从公开资料中定位证据行。[审核程序](../site/scripts/review/facts.ts)核对这些行，再按固定规则判断是否补证。模型没有写入权限。未配置时，模型调用和自动合并均关闭。

## 首次接入

1. 将包含 [catalog-review.yml](../.github/workflows/catalog-review.yml) 和评分脚本的变更通过审查合入 `main`。`pull_request_target` 使用目标分支的规则。检查仓库已启用 GitHub Actions，并允许工作流发布提交状态。
2. 在 [DeepSeek 开放平台](https://platform.deepseek.com/api_keys) 获取 API 密钥并确认账户有可用余额。建议为本工作流单独创建一把，方便后续轮换。当前接入的是 DeepSeek 官方直连 API，模型为 `deepseek-flash`。
3. 进入 GitHub 仓库 **Settings → Secrets and variables → Actions**。在 [Secrets](https://github.com/bubbleptr/awesome-pi/settings/secrets/actions) 新建仓库密钥 `CATALOG_DEEPSEEK_API_KEY`，值为上一步的密钥。只将密钥填入 Secret，不要放在 Variables、源码或 PR 中。
4. 在 [Variables](https://github.com/bubbleptr/awesome-pi/settings/variables/actions) 新建仓库变量 `CATALOG_AI_MODE`，设为 `pilot`。保留 `CATALOG_AUTO_MERGE` 为空或 `false`。
5. 在 [Labels](https://github.com/bubbleptr/awesome-pi/labels) 创建 `catalog-recheck`。为符合下述条件的非草稿 PR 添加该标签。查看 [PR 双语评论](catalog-review.md#投稿人会看到什么)中的结论和修改建议，打开 **Pi Index / catalog → Details** 查看证据原文、判定依据、分项和队列总表。试运行不增加正式分数。

推送新提交会自动复评并更新原评论。在 `pilot` 模式下，推送只触发规则评分。要对最新投稿取证，添加 `catalog-recheck` 标签，若已有标签，先移除再添加。相同输入可复用上次取证结果。

## 选择模式

| `CATALOG_AI_MODE` | 启用取证的时机 | 结果 |
| --- | --- | --- |
| 空、`off` 或其他未识别值 | 不调用 | 保留原规则 |
| `pilot` | 仅添加 `catalog-recheck` 的事件 | 可提示补证，不增加正式分数 |
| `report` | 所有符合条件的评分事件 | 可提示补证，不增加正式分数 |
| `listed` | 所有符合条件的评分事件 | 通过全部要求时，允许按静态核验计入普通收录 |

建议先对已知的合格、重复、高权限和证据不足案例进行试跑，逐项复核原文与结论。确认误判情况可接受后再使用 `report` 或 `listed`。切回 `off` 并取消进行中的任务可暂停后续调用。

## 取证与判定

程序在同类条目中按分类与关键词匹配度排序，同分按条目 ID 排序，只向模型提供排名第一的对照项。每次审核选择以下一种方式。

- **文档取证**适用于客户端、独立工具、未同步主分支或缺少生成文件等投稿。优先选用匹配仓库的 npm 发布提交，否则固定上游默认分支的当前提交。检查 Git 文件类型、大小和内容哈希后，读取 README 开头最多 13 KiB，或其明确链接的同仓库 Pi 接入说明。报告会标明节选。此路径不增加正式审核分。
- **正式静态核验**仅适用于已通过其他检查、只差独立核验即可普通收录的 npm 扩展。优先采用可信人工核验或实测档案。程序需取得对应发布提交的完整 README（最多 6 KiB）与单个 JS 或 TS 入口（最多 8 KiB）。无法取得时只做文档取证。

模型只返回固定字段的整数行号。正数指向文档，负数指向入口源码，`0` 表示找不到直接证据。程序检查字段、行号和原文，报告链接到固定提交的对应行。有效行号只能证明原文存在，仍需留意上下文和节选范围。

| 证据 | 程序检查 |
| --- | --- |
| Pi 接入、功能增量 | 需要具体接入方式、能力和对照项。正式核验要求接入证据来自入口源码 |
| 安装或启动 | 需要实际安装、访问或启动方法。正式核验还要求文档中的安装命令完整匹配投稿包名 |
| 数据外发 | 需说明发送的数据、接收方、实际使用的凭据与费用。测试或演示条件不能代替正常使用条件 |
| 权限范围 | 涉及高权限操作时需说明权限范围。正式核验始终要求权限依据，涉及外发、高权限或敏感操作时交由人工核验 |
| 保留与删除 | 普通外发项目缺少完整说明时只提示。已有云服务规则仍要求保留或删除依据，缺失时提示补证 |

材料与投稿说明冲突时也需补证。程序继续检查 npm 清单、安装脚本、运行依赖和入口中的敏感操作。仅 `listed` 模式下，正式静态核验满足全部条件，才能计入功能增量 10 分、安装说明 5 分和使用边界 10 分。机器公开数据最多 50 分，辅助核验后最多 75 分。精选仍需至少 80 分及对应版本的独立实测、集成测试和上游检查记录。

模型不能发出 GitHub APPROVE 或改写核验档案。开启 `listed` 不会开启自动合并。合并仍需 `CATALOG_AUTO_MERGE=true`、受保护的 `main` 和[全部原有检查](catalog-review.md#上线与停止)。

## 复用证据与重试

机器人在当前 PR 的审核评论中附加隐藏标记，仅保存版本、编码后的行号和 HMAC 校验值。标记绑定仓库、PR、取证规则版本、模式、上游仓库与文件路径、模型、提示词和完整请求内容，包括投稿条目、固定对照项和带行号的材料。标记不含原文、密钥、分数或审核结论。

相同输入下，程序只读取本 PR 中审核机器人的标记，校验 HMAC 后对照本次取得的文件重新验证行号。报告会显示“复用已验证的行号”。上游 CI、版本、维护记录和审核资格每次重新核对。仅 CI 变动也可能改变资料分。输入变化、密钥轮换、标记缺失或校验不通过时重新取证。

- 找不到某项证据（`0`）时直接按规则判断，无需重试。
- 遇到网络异常、服务端 5xx、回复不完整、JSON 无法解析或字段及引用无效时，以相同输入自动重试一次。HTTP 4xx 不自动重试。
- 仍无法取证时显示“核验未完成”（`error`），请维护者查看报告并重试，投稿人无需重新提交。该次取证不加分，也不会因模型失败而获得绿色建议。

## 数据与费用

[DeepSeek 请求](https://api-docs.deepseek.com/zh-cn/api/create-chat-completion)只发往 `https://api.deepseek.com/chat/completions`，不跟随重定向。输入包括双语条目、安装命令、包或版本信息、对照项摘要及公开材料。输入数据 JSON 最多 24 KiB，另有固定提示。PR 对话、审核人身份、仓库令牌和密钥不作为模型输入。工作流不安装或运行投稿包。

请求使用 `temperature=0` 和 [JSON 输出](https://api-docs.deepseek.com/zh-cn/guides/json_mode)，关闭思考模式和流式输出，不提供工具。每次请求最多输出 1,500 token，超时 45 秒。复用行号无需调用模型，一次取证含重试最多请求两次。[DeepSeek API 费用](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)按模型与 token 计费。建议用 `pilot` 并限制标签管理权限来控制费用。

## 排查

| 摘要表现 | 核对项 |
| --- | --- |
| 没有 AI 栏 | 试跑模式是否新添加了标签，公开文档是否可读，是否已经有可信核验 |
| 缺少密钥 | 仓库 Secret 的名称、范围和触发模式 |
| HTTP 401 或 403 | DeepSeek API 密钥和账户权限 |
| HTTP 402 | DeepSeek 账户可用余额 |
| HTTP 429 | 请求频率与并发限制 |
| 核验未完成 | 核对缺失的文档、输入大小、服务错误或无效行号，排除问题后重新添加标签 |
| 证据缺失 | 对照固定版本文档，检查相关信息是否在节选之外 |

本地可运行 `cd site && bun test tests/review*.test.ts`。测试使用模拟的 GitHub、npm 和 DeepSeek 响应，不需要真实密钥。
