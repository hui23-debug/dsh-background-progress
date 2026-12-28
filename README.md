# 后台任务进度条

中文 · [English](#english)

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的后台任务一盏看得见的灯。下载、安装或生成任务转到后台后，输入框上方会显示待命状态、实时总进度、账户余额和本对话花费；点击可展开每个任务的进度、耗时、实时输出，以及带高峰/低峰明细的对话消耗估算。

进度长时间不动，你能及时发现并换源或换工具；没有可测量进度的任务只显示“等待进度”，不编造数字。

同一 bundle 还带一个可选的自动续做 Host 插件（默认关闭）：后台任务成功结束且原会话空闲时，它会唤醒对话继续完成下一步。

## 它能解决什么问题

- **后台任务“躲起来”了**：任务挂到后台以后，不知道它是在正常下载、只是很慢，还是已经卡住。
- **不知道还要不要等**：没有进度，就没法判断该继续等，还是换下载源、换工具。
- **为什么还要人接力？** 下载完成后，还得自己重新开对话、继续守在电脑前。为什么不让它自己接力完成，把人从电脑前省下来？
- **对话花销不透明**：想随手知道本对话大概花了多少，以及高峰、低峰分别是多少。

![显示余额和本对话消耗的待命卡片](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/standby.png)

![显示总进度、余额和本对话消耗的运行中卡片](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/running.png)

![展开后的预估对话消耗明细：高峰时段、低峰时段和合计](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/expanded.png)

## 功能

- **推流订阅，不是轮询。** 任务状态来自 Harness 的后台任务流，实时输出通过只读观察器读取。不刷新页面，也没有定时重新拉取任务的计时器。
- **诚实的进度。** 能上报或输出可测量百分比的任务会显示 0–100%。解析器识别 `42%`、`12.3 MB / 45.6 MB`、`3 of 10`、tqdm 风格进度条和 curl 的数值进度行。没有可测量进度的任务会显示不确定进度条和“等待进度”，不会编造数字。
- **前台噪声过滤。** 短暂的前台工具调用不会进入卡片。有可测量进度的任务约 0.9 秒后显示；没有可测量进度的活动任务需持续约 10 秒才显示。
- **可展开任务列表。** 每项任务显示状态、耗时、最新进度行和它自己的进度条。展开任务可看到命令和实时输出尾部。
- **准确的待命语义。** 只有任务流已连接且没有可展示任务时才显示“待命”。同步中和断线状态会明确显示；已完成任务会保留约 8 秒，然后回到待命。
- **账户余额。** 通过 Harness 现有账户界面和 `remote.account.getBalance` 读取。金额在待命、运行和展开状态下都保留，并在账户变化、窗口重新获得焦点或重新可见、后台任务结束时刷新。
- **本对话消耗估算。** 收起时默认只在原来的位置显示总费用“本对话 约 ¥x.xx”。点击展开后，除后台任务明细外，还会显示预估对话消耗明细：高峰时段和低峰时段各自的金额、对应 token 数，以及合计。有逐请求用量数据时，按每次请求发生时的北京时间分到高峰或低峰，并按当时使用的模型分别计价；跨时段、切换模型的对话会按各自实际用量混合计算。取不到逐请求时段数据时，展开处改为显示“全部按高峰价”和“全部按低峰价”两种全量折算，顶部合计则按当前时段估算。缓存写入 token 按缓存未命中输入计价；未知模型或缺少用量/价格时显示“暂不可用”。这只是估算，不是账单。
- **可选的自动续做插件（默认关闭）。** bundle 还包含一个 Host 插件，在后台任务成功后唤醒空闲对话。见下文。

## 安装

从 npm 安装当前兼容 DSH 0.4 的版本：

```powershell
dsh plugin add dsh-background-progress@1.0.3
```

若你使用多个 profile，可显式指定，例如 `dsh plugin --profile desktop add dsh-background-progress@1.0.3`。

新发布的 `1.0.3` 在约 24 小时内可能还不被不带版本号的安装命令选中，而旧的 `1.0.1` 与 DSH 0.4 不兼容。在发布等待期结束前，请像上面这样显式写 `@1.0.3`；或者直接从 GitHub 源码安装：

```powershell
dsh plugin add github:hui23-debug/dsh-background-progress
```

从 GitHub 源码安装需要本机已安装 Git。

npm 包主页：https://www.npmjs.com/package/dsh-background-progress 。收录到社区目录后，也可以在“插件 → 发现” / dsh-market 中找到。

兼容性：`engines.dsh` 为 `^0.4.0-rc.1`；此版本已在 DeepSeek Harness 0.4.0-rc.1 Desktop 上测试。

## 账户余额与消耗估算

- 余额显示沿用 Harness 现有账户会话。插件不会读取或保存凭据。
- 消耗估算使用 [DeepSeek 模型 & 价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) 公布的公开价格。价格以 `DEEPSEEK_PRICES_CNY` 写在 `client.js` 中；DeepSeek 调价后，内置价格可能过时。
- 高峰时段是北京时间周一至周五 09:00–12:00、14:00–18:00；其余时段及中国法定节假日为空闲时段。代码内置了 2025–2026 年中国法定节假日日期表（参考[国务院办公厅 2026 年部分节假日安排](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm)）；即使是调休上班的周末，也仍按官方的“其余时段”归为空闲时段。
- 有逐请求时段数据时，插件读取会话的 `contextActivity` 投影（DeepSeek Harness 的 `dsh-context` 插件会注册它），按日期、服务商、模型以及高峰/低峰桶汇总，再套用上表价格，并把法定节假日的用量归到低峰。`tokenUsage` 只提供聚合总量，无法单独还原高峰/低峰混合；缺少 `contextActivity` 时，顶部合计退回为“按当前时段套用 `modelSelection` 当前模型价格”的估算。
- 费用公式为：`((未缓存输入 + 缓存写入) × 未命中单价 + 缓存命中 × 命中单价 + 输出 × 输出单价) / 1,000,000`。高峰期 DeepSeek 的单价是低峰期的两倍。
- 以上都是估算，不等于账单；跨模型、官方调价、tokenizer 或计费口径变化都可能产生偏差。
- 显示值永远不会被当作精确账单。

## 可选：后台任务成功结束后自动续做

bundle 还包含第二个 Host 插件 `dsh-background-progress/auto-resume`，默认配置为**关闭**。安装 bundle 后不做任何修改，Harness 原有的完成唤醒行为保持不变。

启用后，它会在任务成功结束且原会话空闲时，向原会话发送带 `[后台任务自动续做]` 标记的 follow-up 消息，要求模型继续未完成的工作。

只有以下条件全部满足时才会唤醒：

1. 任务以 `completed` 结算，且没有 `exitCode` 或 `exitCode === 0`；
2. 结算不是 teardown，且 `awaited` 不为 true；
3. 任务有 owner，且对应 Agent 当前为 `idle`；
4. 该任务尚未被续做过；
5. 连续续做预算尚未用完（`maxConsecutiveResumes`，默认 3）。真实用户发送的消息会重置该预算；可选 `minRuntimeMs` 用于跳过运行时间不足的任务。

失败、取消、结果已被领取或原会话忙碌的结算，不会触发此插件的唤醒。

### 启用方法

自动续做必须接管 Harness 内置 `tool-jobs` 的唤醒通道，否则两个插件可能同时唤醒同一个空闲会话。请在你的 **profile patch**（不是插件包）中添加覆盖项，例如：

```yaml
- id: tool-jobs
  name: '@deepseek-ai/dsh-tool-jobs'
  config:
    completionDelivery: quiet

- id: background-auto-resume
  name: dsh-background-progress/auto-resume
  config:
    enabled: true
    maxConsecutiveResumes: 3
```

上面的 `tool-jobs` 配置会替换该行的完整配置；如果你已经使用了其他 `tool-jobs` 设置，请一并保留。`quiet` 会保留内置完成通知，但让它们等待下一轮，而不是主动开启新轮次。配置生效需要重新组合 profile 或重启。

自动续做关闭（默认）时，此 bundle 不会添加任何 `tool-jobs` 覆盖配置。

## 数据与范围

- 任务状态只存在于 Harness 的进程中。本插件不会持久化任务列表、输出、余额或消耗。
- 任务可见范围遵循 `ctx.jobs.watchRows(sessionId)`：当前会话自己的任务，以及该会话可见的未归属任务。
- 插件不会添加模型提示词、工具或会话事件，只观察现有的任务、账户与会话投影。
- 在非常窄的宽度下，任务数量以及“余额”“本对话”标签会收起，给进度条留出空间；数值仍然显示。
- 这是社区插件，不是 DeepSeek 官方产品。

## 许可证

MIT。见 [LICENSE](LICENSE)。

---

<a id="english"></a>

# Background task progress for DeepSeek Harness

[中文](#后台任务进度条) · English

A visible light for background jobs in [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). When a download, install, or generation job moves to the background, a card above the composer shows standby, live total progress, account balance, and this chat's estimated spend; expand it to see each job's progress, elapsed time, and live output, plus a peak/off-peak conversation-spend breakdown.

If progress stalls, you can spot it and switch sources or tools; jobs without measurable progress show “Waiting for progress” instead of a made-up number.

The same bundle also includes an optional auto-resume Host plugin (off by default): when a background job succeeds and the original conversation is idle, it wakes the conversation to continue the next step.

## What problems does it solve?

- **Background jobs are out of sight.** Once a task goes to the background, you cannot tell whether it is downloading normally, just slow, or already stuck.
- **You do not know whether to keep waiting.** Without progress, you cannot decide whether to switch download sources or tools.
- **Why still need a human relay?** After the download, you still have to reopen the conversation and stay at the computer. Why can't the AI pick up the remaining work by itself, so you don't need to keep watching?
- **Conversation spend is opaque.** You cannot quickly see roughly how much this chat has cost, or how its peak and off-peak portions compare.

![Standby card showing balance and conversation spend](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/standby.png)

![Running card showing total progress, balance and conversation spend](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/running.png)

![Expanded conversation-spend estimate showing peak hours, off-peak hours and the total](https://raw.githubusercontent.com/hui23-debug/dsh-background-progress/main/screenshots/expanded.png)

## Features

- **Streaming, not polling.** Task state comes from Harness's background-job stream, and live output is read through a non-consuming observer. There is no page refresh and no timer that re-fetches tasks.
- **Honest progress.** A task that reports or prints a measurable percentage shows 0–100%. The parser recognizes `42%`, `12.3 MB / 45.6 MB`, `3 of 10`, tqdm-style bars, and curl's numeric progress rows. A task without measurable progress shows an indeterminate bar and “Waiting for progress” instead of a made-up number.
- **Foreground noise filter.** Short foreground tool calls do not enter the card. A task with measurable progress appears after about 0.9 seconds; an unmeasured live task needs about 10 seconds before it appears.
- **Expandable task list.** Each task shows status, elapsed time, latest progress line, and its own progress bar. Expanding a task reveals its command and the tail of its live output.
- **Idle semantics.** “Standby” appears only when the task stream is connected and there is no displayable task. Syncing and disconnected states are shown explicitly; finished tasks remain visible for about 8 seconds before returning to standby.
- **Account balance.** Read through Harness's existing account UI and `remote.account.getBalance`. The amount stays visible in standby, running and expanded states, and is refreshed when the account changes, the window regains focus or visibility, or a background task ends.
- **Conversation spend estimate.** When collapsed, the original cost chip shows only the total, “This chat ≈ ¥x.xx”. Expanding the card adds a spend breakdown beside the background-task details: peak-hours and off-peak-hours amounts, their token counts, and the total. When per-request usage data is available, each request is assigned to its actual Beijing-time band and priced with the model it used, so conversations that cross time bands or switch models are mixed from their actual usage. Without per-request timing data, the two rows become “All at peak price” and “All at off-peak price” scenarios for the aggregate usage, while the summary total falls back to the current time band. Cache-write tokens are priced as cache-miss input. Unknown models or missing usage/prices show “Unavailable”. This is an estimate, not a bill.
- **Optional auto-resume plugin (off by default).** The bundle also contains a Host plugin for resuming an idle conversation after a successful background job. See below.

## Install

Install the current DSH 0.4-compatible release from npm:

```powershell
dsh plugin add dsh-background-progress@1.0.3
```

If you use several profiles, pass the profile explicitly, for example `dsh plugin --profile desktop add dsh-background-progress@1.0.3`.

For about 24 hours after release, an unversioned install may still resolve the older `1.0.1`, which is incompatible with DSH 0.4. Pin `@1.0.3` as shown above during that window, or install from GitHub source:

```powershell
dsh plugin add github:hui23-debug/dsh-background-progress
```

Installing from GitHub source requires Git on your machine.

Package page: https://www.npmjs.com/package/dsh-background-progress. After the entry has been accepted into the community catalog, it can also be found in Plugins → Discover / dsh-market.

Compatibility: `engines.dsh` is `^0.4.0-rc.1`; this release was tested on DeepSeek Harness 0.4.0-rc.1 Desktop.

## Account balance and spend estimate

- The balance display uses the existing Harness account session. The plugin does not read or store credentials.
- The spend estimate uses the public prices listed on [DeepSeek 模型 & 价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/). Prices are embedded in `client.js` as `DEEPSEEK_PRICES_CNY` and may become stale when DeepSeek changes its price list.
- Peak pricing applies Monday–Friday 09:00–12:00 and 14:00–18:00 Beijing time; all other hours and Chinese public holidays are off-peak. A 2025–2026 Chinese public-holiday date table is built in (see the [State Council’s 2026 holiday schedule](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm)). Weekend make-up workdays still count as off-peak under the official “all other times” wording.
- When per-request timing data is present, the plugin reads the session's `contextActivity` projection (registered by the Harness `dsh-context` plugin), sums each date/provider/model/band bucket, applies the price table, and moves holiday usage to off-peak. `tokenUsage` only carries aggregate totals and cannot reconstruct a peak/off-peak mix by itself; without `contextActivity`, the summary total falls back to pricing the aggregate with the current `modelSelection` model and current time band.
- Formula: `((uncached input + cache write) × miss price + cache read × hit price + output × output price) / 1,000,000`. DeepSeek's peak prices are twice its off-peak prices.
- These are estimates, never an exact bill. Model switches, official repricing, tokenizer differences or billing-rule changes can cause deviations.

## Optional: auto-resume after a successful background job

The bundle contains a second Host plugin, `dsh-background-progress/auto-resume`, configured **off** by default. Installing the bundle without changing anything leaves Harness's built-in completion-wake behaviour untouched.

When enabled, it wakes the original idle conversation with a follow-up message carrying the `[后台任务自动续做]` marker, asking the model to continue unfinished work after a job succeeds.

It only wakes when all of these are true:

1. the job settled as `completed` with no `exitCode` or `exitCode === 0`;
2. the settlement is not a teardown and `awaited` is not true;
3. the job has an owner and that agent is currently `idle`;
4. this job has not already been resumed;
5. the consecutive resume budget has not been exhausted (`maxConsecutiveResumes`, default 3). A real user-authored message resets that budget. Optional `minRuntimeMs` skips jobs that ran for less than the configured time.

Failed, cancelled, already-awaited or busy-owner settlements never trigger a wake from this plugin.

### Enabling it

Auto-resume must take over the wake-up lane from Harness's built-in `tool-jobs` plugin; otherwise both plugins could wake the same idle owner. Add overrides to your **profile patch** (not to this package), for example:

```yaml
- id: tool-jobs
  name: '@deepseek-ai/dsh-tool-jobs'
  config:
    completionDelivery: quiet

- id: background-auto-resume
  name: dsh-background-progress/auto-resume
  config:
    enabled: true
    maxConsecutiveResumes: 3
```

The `tool-jobs` config above replaces that row's whole config; restate any other `tool-jobs` settings you already use. `quiet` keeps the built-in completion notices but makes them wait for the next turn instead of opening one. Acceptance and activation require a profile recomposition or restart.

With auto-resume off (the default), no `tool-jobs` override is applied by this bundle.

## Data and scope

- Task state is process-local in Harness. This plugin does not persist task lists, output, balances or spend.
- Task visibility follows `ctx.jobs.watchRows(sessionId)`: the session's own jobs plus any unowned jobs visible to that session.
- The plugin adds no model prompt, tool, or session event. It observes existing job/account/session projections.
- At very narrow widths the task count and “Balance”/“This chat” labels collapse to leave room for the progress bar; the numeric values stay visible.
- This is a community plugin, not an official DeepSeek product.

## License

MIT. See [LICENSE](LICENSE).
