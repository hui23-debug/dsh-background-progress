# 后台任务进度条

中文 · [English](#english)

一个常驻在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 消息输入框上方的小卡片。它显示后台任务的实时进度、会话空闲时的绿色待命灯、当前账户余额和本对话的消耗估算。点击卡片可展开每项任务自己的进度，不覆盖对话。

![显示余额和本对话消耗的待命卡片](screenshots/standby.png)

![显示总进度、余额和本对话消耗的运行中卡片](screenshots/running.png)

## 功能

- **推流订阅，不是轮询。** 任务状态来自 Harness 的后台任务流，实时输出通过只读观察器读取。不刷新页面，也没有定时重新拉取任务的计时器。
- **诚实的进度。** 能上报或输出可测量百分比的任务会显示 0–100%。解析器识别 `42%`、`12.3 MB / 45.6 MB`、`3 of 10`、tqdm 风格进度条和 curl 的数值进度行。没有可测量进度的任务会显示不确定进度条和“等待进度”，不会编造数字。
- **前台噪声过滤。** 短暂的前台工具调用不会进入卡片。有可测量进度的任务约 0.9 秒后显示；没有可测量进度的活动任务需持续约 10 秒才显示。
- **可展开任务列表。** 每项任务显示状态、耗时、最新进度行和它自己的进度条。展开任务可看到命令和实时输出尾部。
- **准确的待命语义。** 只有任务流已连接且没有可展示任务时才显示“待命”。同步中和断线状态会明确显示；已完成任务会保留约 8 秒，然后回到待命。
- **账户余额。** 通过 Harness 现有账户界面和 `remote.account.getBalance` 读取。金额在待命、运行和展开状态下都保留，并在账户变化、窗口重新获得焦点或重新可见、后台任务结束时刷新。
- **本对话消耗估算。** 显示为“本对话 约 ¥x.xx”。它使用会话的 `tokenUsage` 和 `modelSelection` 投影以及 DeepSeek 公布的人民币价格，分别计算缓存命中输入、缓存未命中输入和输出，并按当前北京时间选择高峰或空闲价格。缓存写入 token 按缓存未命中输入计价。这只是估算，不是账单；未知模型显示“暂不可用”。
- **可选的自动续做插件（默认关闭）。** bundle 还包含一个 Host 插件，在后台任务成功后唤醒空闲对话。见下文。

## 安装

```powershell
dsh plugin add github:hui23-debug/dsh-background-progress
```

它直接从 GitHub 仓库安装此插件。若你使用多个 profile，可显式指定，例如 `dsh plugin --profile desktop add github:hui23-debug/dsh-background-progress`。

npm 包尚未发布；发布后 `dsh plugin add dsh-background-progress` 也能用。收录到社区目录后，也可以在“插件 → 发现” / dsh-market 中找到。

兼容性：`engines.dsh` 为 `^0.3.0-rc.5`；此版本已在 DeepSeek Harness 0.3.0-rc.5 Desktop 上测试。

## 账户余额与消耗估算

- 余额显示沿用 Harness 现有账户会话。插件不会读取或保存凭据。
- 消耗估算使用 [DeepSeek 模型 & 价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) 公布的公开价格。价格以 `DEEPSEEK_PRICES_CNY` 写在 `client.js` 中；DeepSeek 调价后，内置价格可能过时。
- 高峰时段近似为北京时间周一至周五 09:00–12:00 和 14:00–18:00，未考虑中国法定节假日。跨峰谷的对话、切换模型或对话中途调价，都会让实际费用与显示估算产生差异。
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

A compact progress card that lives above the message composer in [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). It shows live progress for background jobs, a green standby lamp when the conversation is idle, the current account balance, and an approximate conversation spend. Click the card to expand each task's own progress without covering the chat.

![Standby card showing balance and conversation spend](screenshots/standby.png)

![Running card showing total progress, balance and conversation spend](screenshots/running.png)

## Features

- **Streaming, not polling.** Task state comes from Harness's background-job stream, and live output is read through a non-consuming observer. There is no page refresh and no timer that re-fetches tasks.
- **Honest progress.** A task that reports or prints a measurable percentage shows 0–100%. The parser recognizes `42%`, `12.3 MB / 45.6 MB`, `3 of 10`, tqdm-style bars, and curl's numeric progress rows. A task without measurable progress shows an indeterminate bar and “Waiting for progress” instead of a made-up number.
- **Foreground noise filter.** Short foreground tool calls do not enter the card. A task with measurable progress appears after about 0.9 seconds; an unmeasured live task needs about 10 seconds before it appears.
- **Expandable task list.** Each task shows status, elapsed time, latest progress line, and its own progress bar. Expanding a task reveals its command and the tail of its live output.
- **Idle semantics.** “Standby” appears only when the task stream is connected and there is no displayable task. Syncing and disconnected states are shown explicitly; finished tasks remain visible for about 8 seconds before returning to standby.
- **Account balance.** Read through Harness's existing account UI and `remote.account.getBalance`. The amount stays visible in standby, running and expanded states, and is refreshed when the account changes, the window regains focus or visibility, or a background task ends.
- **Conversation spend estimate.** Shown as “This chat ≈ ¥x.xx”. It uses the session's `tokenUsage` and `modelSelection` projections and DeepSeek's published CNY prices, separating cache-hit input, cache-miss input, and output, and selecting peak or off-peak pricing for the current Beijing time. Cache-write tokens are priced as cache-miss input. This is an estimate, not a bill; unknown models show “Unavailable”.
- **Optional auto-resume plugin (off by default).** The bundle also contains a Host plugin for resuming an idle conversation after a successful background job. See below.

## Install

```powershell
dsh plugin add github:hui23-debug/dsh-background-progress
```

This installs the plugin directly from its GitHub repository. If you use several profiles, pass the profile explicitly, for example `dsh plugin --profile desktop add github:hui23-debug/dsh-background-progress`.

An npm package has not been published yet; once it is, `dsh plugin add dsh-background-progress` will also work. After the entry has been accepted into the community catalog, it can also be found in Plugins → Discover / dsh-market.

Compatibility: `engines.dsh` is `^0.3.0-rc.5`; this release was tested on DeepSeek Harness 0.3.0-rc.5 Desktop.

## Account balance and spend estimate

- The balance display uses the existing Harness account session. The plugin does not read or store credentials.
- The spend estimate uses the public prices listed on [DeepSeek 模型 & 价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/). Prices are embedded in `client.js` as `DEEPSEEK_PRICES_CNY` and may become stale when DeepSeek changes its price list.
- Peak hours are approximated as Monday–Friday 09:00–12:00 and 14:00–18:00 Beijing time; Chinese public holidays are not modelled. A conversation spanning peak and off-peak periods, switching models, or changing prices mid-conversation will differ from the displayed estimate.
- The display is never presented as an exact bill.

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
