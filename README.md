# Background task progress for DeepSeek Harness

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
