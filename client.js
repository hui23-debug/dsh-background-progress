window.__ModuleLoader__.load({
  id: 'dsh-background-progress',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useId, useMemo, useRef, useState } = React

    const NS = 'background-progress'
    const EMPTY_ROWS = Object.freeze([])
    const SHOW_AFTER_MS = 900
    const UNMEASURED_SHOW_AFTER_MS = 10000
    const DONE_HOLD_MS = 8000
    const TICK_MS = 1000
    const OUTPUT_TAIL_CHARS = 4000
    const OUTPUT_VIEW_CHARS = 2400

    const zh = {
      'region': '后台任务进度',
      'total': '总进度',
      'count.one': '{count} 项',
      'count.many': '{count} 项',
      'expand': '展开后台任务进度',
      'collapse': '收起后台任务进度',
      'summaryAria': '后台任务总进度 {value}，{count}，{action}',
      'idle': '待命',
      'idleAria': '后台任务进度：当前待命，{action}',
      'empty': '当前没有后台任务，有新任务时会在这里显示进度。',
      'connecting': '连接中…',
      'waitingProgress': '等待进度',
      'syncing': '同步中…',
      'disconnected': '连接中断',
      'syncHint': '正在重新连接后台任务流…',
      'syncAria': '后台任务进度：正在同步，{action}',
      'lostAria': '后台任务进度：连接中断，{action}',
      'summaryFailed': '有任务失败',
      'summaryStopped': '有任务已停止',
      'indeterminate': '进度不确定',
      'announce.running': '后台任务进行中：{count} 项',
      'announce.completed': '后台任务已完成：{count} 项',
      'announce.failed': '后台任务有失败：{count} 项',
      'announce.killed': '后台任务已停止：{count} 项',
      'announce.idle': '后台任务已空闲',
      'announce.syncing': '正在同步后台任务',
      'announce.lost': '后台任务连接中断',
      'progressUnknown': '进度未知',
      'taskAria': '{label}，{status}，{progress}，{action}',
      'taskActionExpand': '展开详情',
      'taskActionCollapse': '收起详情',
      'balance.label': '余额',
      'balance.loading': '读取中…',
      'balance.signedOut': '未登录',
      'balance.unavailable': '暂不可用',
      'cost.label': '本对话',
      'cost.approx': '约 {value}',
      'cost.unavailable': '暂不可用',
      'cost.hintActivity': '按每次请求的时段和模型估算；点击可看高峰/低峰明细',
      'cost.hintAggregate': '按当前时段和所选模型的公开单价估算；缺少逐请求时段明细',
      'cost.detailTitle': '预估对话消耗',
      'cost.peakUsed': '高峰时段',
      'cost.offUsed': '低峰时段',
      'cost.peakAll': '全部按高峰价',
      'cost.offAll': '全部按低峰价',
      'cost.tokens': '{count} tok',
      'cost.noteActivity': '按每次请求发生时的北京时间分时段、按模型分别计价。高峰为周一至周五 9:00–12:00、14:00–18:00，其余为空闲时段；已按内置的中国法定节假日表校正。估算值，不是账单。',
      'cost.noteAggregate': '未读取到逐请求时段数据。两行分别将全部用量按高峰价、低峰价折算；顶部合计仍按当前时段估算。估算值，不是账单。',
      'cost.detailUnavailable': '暂不可用：缺少用量、模型价格或时段数据。',
      'cost.partialNote': '只统计内置价格表可识别的 DeepSeek 用量。',
      'taskExpand': '查看任务详情：{label}',
      'taskCollapse': '收起任务详情：{label}',
      'taskUntitled': '未命名任务',
      'details': '任务详情',
      'command': '命令',
      'output': '实时输出',
      'noOutput': '还没有实时输出',
      'footnote': '进度来自任务上报的进度行和最新实时输出',
      'elapsed': '耗时 {time}',
      'status.running': '进行中',
      'status.stopping': '正在停止',
      'status.completed': '已完成',
      'status.failed': '失败',
      'status.killed': '已停止',
    }

    const en = {
      'region': 'Background task progress',
      'total': 'Total',
      'count.one': '{count} task',
      'count.many': '{count} tasks',
      'expand': 'Show background task progress',
      'collapse': 'Hide background task progress',
      'summaryAria': 'Background task total progress {value}, {count}, {action}',
      'idle': 'Idle',
      'idleAria': 'Background task progress: idle, {action}',
      'empty': 'No background tasks right now. Progress appears here when one starts.',
      'connecting': 'Connecting…',
      'waitingProgress': 'Waiting for progress',
      'syncing': 'Syncing…',
      'disconnected': 'Disconnected',
      'syncHint': 'Reconnecting to the background task stream…',
      'syncAria': 'Background task progress: syncing, {action}',
      'lostAria': 'Background task progress: disconnected, {action}',
      'summaryFailed': 'Task failed',
      'summaryStopped': 'Task stopped',
      'indeterminate': 'Progress unknown',
      'announce.running': 'Background tasks running: {count}',
      'announce.completed': 'Background tasks completed: {count}',
      'announce.failed': 'Background task failed: {count}',
      'announce.killed': 'Background task stopped: {count}',
      'announce.idle': 'Background tasks idle',
      'announce.syncing': 'Syncing background tasks',
      'announce.lost': 'Background task connection lost',
      'progressUnknown': 'Progress unknown',
      'taskAria': '{label}, {status}, {progress}, {action}',
      'taskActionExpand': 'Show details',
      'taskActionCollapse': 'Hide details',
      'balance.label': 'Balance',
      'balance.loading': 'Loading…',
      'balance.signedOut': 'Signed out',
      'balance.unavailable': 'Unavailable',
      'cost.label': 'This chat',
      'cost.approx': '≈ {value}',
      'cost.unavailable': 'Unavailable',
      'cost.hintActivity': 'Estimated from each request’s time band and model; expand for peak/off-peak details',
      'cost.hintAggregate': 'Estimated with the current time band and selected model; per-request timing is unavailable',
      'cost.detailTitle': 'Estimated conversation spend',
      'cost.peakUsed': 'Peak hours',
      'cost.offUsed': 'Off-peak hours',
      'cost.peakAll': 'All at peak price',
      'cost.offAll': 'All at off-peak price',
      'cost.tokens': '{count} tok',
      'cost.noteActivity': 'Uses each request’s Beijing-time band and model prices. Peak is Mon–Fri 09:00–12:00 and 14:00–18:00; all other times are off-peak. Built-in Chinese public-holiday dates are applied. Estimate, not a bill.',
      'cost.noteAggregate': 'No per-request timing data was available. The two rows apply all usage at peak or off-peak prices; the summary total still uses the current band. Estimate, not a bill.',
      'cost.detailUnavailable': 'Unavailable: usage, model price, or timing data is missing.',
      'cost.partialNote': 'Only DeepSeek usage with a known price in the built-in table is counted.',
      'taskExpand': 'Show task details: {label}',
      'taskCollapse': 'Hide task details: {label}',
      'taskUntitled': 'Untitled task',
      'details': 'Task details',
      'command': 'Command',
      'output': 'Live output',
      'noOutput': 'No live output yet',
      'footnote': 'Progress comes from reported job progress and the latest live output',
      'elapsed': '{time} elapsed',
      'status.running': 'Running',
      'status.stopping': 'Stopping',
      'status.completed': 'Completed',
      'status.failed': 'Failed',
      'status.killed': 'Stopped',
    }

    const CSS = `
.bgp-root {
  display: flex;
  flex: none;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  position: relative;
  z-index: 2;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  text-align: left;
}
.bgp-card {
  box-sizing: border-box;
  width: min(100%, 440px);
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  transition: box-shadow 0.15s ease;
}
.bgp-root[data-expanded] .bgp-card {
  box-shadow: 0 8px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
}
.bgp-summary {
  display: flex;
  align-items: center;
  gap: 7px;
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  margin: 0;
  padding: 0 9px 0 10px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12.5px;
  line-height: 18px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.bgp-summary:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent);
}
.bgp-summary:focus-visible,
.bgp-task-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.bgp-title {
  flex: none;
  font-weight: 500;
}
.bgp-track {
  position: relative;
  flex: 1 1 auto;
  min-width: 36px;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 18%, transparent);
}
.bgp-fill {
  display: block;
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  transition: width 0.35s ease, background-color 0.2s ease;
}
.bgp-root[data-tone='success'] .bgp-fill { background: var(--dsw-alias-state-success-primary); }
.bgp-root[data-tone='error'] .bgp-fill { background: var(--dsw-alias-state-error-primary); }
.bgp-root[data-tone='idle'] .bgp-fill { background: var(--dsw-alias-state-idle-primary); }
.bgp-track[data-indeterminate] .bgp-fill {
  width: 38%;
  opacity: 0.82;
  animation: bgp-slide 1.25s ease-in-out infinite;
}
.bgp-percent {
  flex: none;
  min-width: 34px;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  text-align: right;
  text-overflow: ellipsis;
}
.bgp-percent[data-qualitative] {
  max-width: 76px;
  color: var(--dsw-alias-label-secondary);
  font-weight: 400;
}
.bgp-count {
  flex: none;
  max-width: 68px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 400;
  text-overflow: ellipsis;
}
.bgp-balance {
  display: inline-flex;
  flex: none;
  align-items: baseline;
  gap: 4px;
  max-width: 240px;
  overflow: hidden;
  padding-left: 7px;
  border-left: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.bgp-balance-value {
  display: block;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bgp-balance[data-state='loading'] .bgp-balance-value,
.bgp-balance[data-state='signed-out'] .bgp-balance-value,
.bgp-balance[data-state='unavailable'] .bgp-balance-value {
  color: var(--dsw-alias-label-secondary);
  font-weight: 400;
}
.bgp-cost {
  display: inline-flex;
  flex: none;
  align-items: baseline;
  gap: 4px;
  max-width: 230px;
  overflow: hidden;
  padding-left: 7px;
  border-left: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.bgp-cost-value {
  display: block;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bgp-cost[data-state='unavailable'] .bgp-cost-value {
  color: var(--dsw-alias-label-secondary);
  font-weight: 400;
}
.bgp-cost-detail {
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-sizing: border-box;
  margin: 4px 1px 7px;
  padding: 8px 9px 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
}
.bgp-cost-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 3px 8px;
}
.bgp-cost-detail-title {
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 16px;
}
.bgp-cost-detail-total {
  margin-left: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  line-height: 16px;
  white-space: nowrap;
}
.bgp-cost-detail-amount {
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.bgp-cost-bands {
  display: flex;
  gap: 6px;
}
.bgp-cost-band {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  padding: 6px 8px 5px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base);
}
.bgp-cost-band-label {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bgp-cost-band-value {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 18px;
}
.bgp-cost-band-meta {
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  line-height: 13px;
  white-space: nowrap;
}
.bgp-cost-detail-note {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 15px;
}
.bgp-chevron {
  flex: none;
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-secondary);
  transition: transform 0.18s ease;
}
.bgp-root[data-expanded] .bgp-chevron { transform: rotate(180deg); }
.bgp-panel {
  padding: 4px 6px 7px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.bgp-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 224px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
}
.bgp-task { min-width: 0; border-radius: 8px; }
.bgp-task-button {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 5px;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 7px 6px 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.bgp-task-button:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent);
}
.bgp-task-top {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.bgp-task-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bgp-task-pct {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.bgp-task-chevron {
  flex: none;
  width: 10px;
  height: 10px;
  color: var(--dsw-alias-label-secondary);
  transition: transform 0.15s ease;
}
.bgp-task-button[aria-expanded='true'] .bgp-task-chevron { transform: rotate(180deg); }
.bgp-task-track {
  display: block;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 18%, transparent);
}
.bgp-task-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  transition: width 0.35s ease;
}
.bgp-task[data-status='completed'] .bgp-task-fill { background: var(--dsw-alias-state-success-primary); }
.bgp-task[data-status='failed'] .bgp-task-fill { background: var(--dsw-alias-state-error-primary); }
.bgp-task[data-status='killed'] .bgp-task-fill { background: var(--dsw-alias-state-idle-primary); }
.bgp-task-fill[data-indeterminate] {
  width: 36%;
  opacity: 0.78;
  animation: bgp-slide 1.25s ease-in-out infinite;
}
.bgp-task-meta,
.bgp-task-hint {
  display: block;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bgp-task-hint {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
}
.bgp-task-detail {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 6px 7px;
  padding: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
}
.bgp-detail-label {
  display: block;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 500;
  line-height: 14px;
}
.bgp-command,
.bgp-output {
  display: block;
  box-sizing: border-box;
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 11px;
  line-height: 15px;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow-y: auto;
}
.bgp-command {
  max-height: 48px;
  color: var(--dsw-alias-label-primary);
}
.bgp-output {
  max-height: 124px;
  padding: 6px 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.bgp-empty {
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
}
.bgp-empty-state {
  padding: 10px 8px 11px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.bgp-foot {
  padding: 7px 6px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 14px;
}
.bgp-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.bgp-glyph {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--dsw-alias-state-idle-primary);
}
.bgp-glyph svg { display: block; width: 14px; height: 14px; }
.bgp-root[data-tone='active'] .bgp-glyph,
.bgp-task[data-status='running'] .bgp-glyph { color: var(--dsw-alias-brand-primary); }
.bgp-root[data-tone='connecting'] .bgp-glyph { color: var(--dsw-alias-brand-primary); }
.bgp-root[data-tone='success'] .bgp-glyph,
.bgp-task[data-status='completed'] .bgp-glyph { color: var(--dsw-alias-state-success-primary); }
.bgp-root[data-tone='error'] .bgp-glyph,
.bgp-task[data-status='failed'] .bgp-glyph { color: var(--dsw-alias-state-error-primary); }
.bgp-root[data-tone='standby'] .bgp-glyph { color: var(--dsw-alias-state-success-primary); }
.bgp-task[data-status='stopping'] .bgp-glyph { color: var(--dsw-alias-state-warn-primary); }
.bgp-spinner {
  display: block;
  box-sizing: border-box;
  width: 10px;
  height: 10px;
  border: 1.5px solid color-mix(in srgb, var(--dsw-alias-label-secondary) 26%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: bgp-spin 0.9s linear infinite;
}
@keyframes bgp-spin { to { transform: rotate(360deg); } }
@keyframes bgp-slide {
  from { transform: translateX(-110%); }
  to { transform: translateX(300%); }
}
.bgp-root[data-compact]:not([data-expanded]) .bgp-card { width: auto; }
.bgp-root[data-compact]:not([data-expanded]) .bgp-title,
.bgp-root[data-compact]:not([data-expanded]) .bgp-track { display: none; }
.bgp-root[data-compact]:not([data-expanded]) .bgp-summary {
  gap: 6px;
  padding: 0 10px;
}
.bgp-root[data-compact]:not([data-expanded]) .bgp-percent {
  min-width: 0;
  max-width: none;
}
@media (max-width: 560px) {
  .bgp-count { display: none; }
  .bgp-balance-label,
  .bgp-cost-label { display: none; }
  .bgp-summary { gap: 6px; padding-inline: 8px; }
}
@media (max-width: 420px) {
  .bgp-title { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .bgp-fill, .bgp-task-fill, .bgp-chevron, .bgp-task-chevron { transition: none; }
  .bgp-spinner { animation: none; border-top-color: currentColor; }
  .bgp-track[data-indeterminate] .bgp-fill,
  .bgp-task-fill[data-indeterminate] { width: 100%; transform: none; opacity: 0.35; animation: none; }
}
`

    function isLive(job) {
      return job.status === 'running' || job.status === 'stopping'
    }

    function displayStatus(job) {
      if (job.status === 'completed' && typeof job.exitCode === 'number' && job.exitCode !== 0) return 'failed'
      return job.status
    }

    function stripTerminal(text) {
      return String(text == null ? '' : text).replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
    }

    function parsePercent(text) {
      const pattern = /(?:^|[^\d])(\d{1,3}(?:[.,]\d{1,2})?)\s*[%％]/g
      let value = null
      let match
      while ((match = pattern.exec(text)) !== null) {
        const parsed = Number(match[1].replace(',', '.'))
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 100) value = parsed / 100
      }
      return value
    }

    function parseFraction(text) {
      const pattern = /(?:^|[\s:(\[|])(\d[\d,]*(?:\.\d+)?)\s*([kmgt]i?b|[kmgt]b|bytes?|b)?\s*(?:\/|of)\s*(\d[\d,]*(?:\.\d+)?)\s*([kmgt]i?b|[kmgt]b|bytes?|b)?(?=$|[\s)\],;|])/gi
      const units = { b: 1, byte: 1, bytes: 1, k: 1024, kb: 1024, kib: 1024, m: 1024 ** 2, mb: 1024 ** 2, mib: 1024 ** 2, g: 1024 ** 3, gb: 1024 ** 3, gib: 1024 ** 3, t: 1024 ** 4, tb: 1024 ** 4, tib: 1024 ** 4 }
      let value = null
      let match
      while ((match = pattern.exec(text)) !== null) {
        const numerator = Number(match[1].replace(/,/g, ''))
        const denominator = Number(match[3].replace(/,/g, ''))
        if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) continue
        const numeratorUnit = match[2] ? match[2].toLowerCase() : undefined
        const denominatorUnit = match[4] ? match[4].toLowerCase() : undefined
        const numeratorFactor = numeratorUnit ? (units[numeratorUnit] || 1) : (denominatorUnit ? (units[denominatorUnit] || 1) : 1)
        const denominatorFactor = denominatorUnit ? (units[denominatorUnit] || 1) : (numeratorUnit ? (units[numeratorUnit] || 1) : 1)
        const ratio = (numerator * numeratorFactor) / (denominator * denominatorFactor)
        if (Number.isFinite(ratio) && ratio >= 0 && ratio <= 1.0001) value = Math.min(1, ratio)
      }
      return value
    }

    function progressFromText(text) {
      const cleaned = stripTerminal(text).slice(-OUTPUT_TAIL_CHARS)
      if (cleaned.trim() === '') return { ratio: null, line: '' }
      const lines = cleaned.split(/[\r\n]+/).map(line => line.trim()).filter(Boolean)
      for (let index = lines.length - 1; index >= Math.max(0, lines.length - 10); index -= 1) {
        const line = lines[index]
        const percent = parsePercent(line)
        if (percent !== null) return { ratio: percent, line }
        const curl = parseCurlPercent(line)
        if (curl !== null) return { ratio: curl, line }
        const fraction = parseFraction(line)
        if (fraction !== null) return { ratio: fraction, line }
      }
      return { ratio: null, line: lines.length > 0 ? lines[lines.length - 1] : '' }
    }

    function parseCurlPercent(line) {
      const parts = line.trim().split(/\s+/)
      if (parts.length < 9 || !/^\d{1,3}$/.test(parts[0])) return null
      if (!/\d+:\d{2}:\d{2}|--:--:--/.test(line)) return null
      const percent = Number(parts[0])
      return percent >= 0 && percent <= 100 ? percent / 100 : null
    }

    function shortenLine(text, limit) {
      const line = stripTerminal(text).replace(/\s+/g, ' ').trim()
      return line.length > limit ? `${line.slice(0, limit - 1)}…` : line
    }

    function analyzeJob(job, outputText) {
      const reported = shortenLine(job.progress == null ? '' : job.progress, 180)
      const fromReport = reported === '' ? { ratio: null, line: '' } : progressFromText(reported)
      const fromOutput = progressFromText(outputText)
      let ratio = fromReport.ratio
      if (ratio === null) ratio = fromOutput.ratio
      let hint = reported
      if (hint === '') hint = shortenLine(fromOutput.line, 180)
      if (hint === '' && job.detail) hint = shortenLine(job.detail, 180)
      return { ratio, hint }
    }

    function formatDuration(milliseconds) {
      const seconds = Math.max(0, Math.floor(milliseconds / 1000))
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const rest = seconds % 60
      const pad = number => String(number).padStart(2, '0')
      return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${pad(minutes)}:${pad(rest)}`
    }

    function outputTail(text) {
      const cleaned = stripTerminal(text).replace(/\r\n?/g, '\n').trimEnd()
      if (cleaned === '') return ''
      let tail = cleaned.split('\n').slice(-8).join('\n')
      if (tail.length > OUTPUT_VIEW_CHARS) {
        tail = tail.slice(-OUTPUT_VIEW_CHARS)
        const firstBreak = tail.indexOf('\n')
        if (firstBreak >= 0) tail = tail.slice(firstBreak + 1)
      }
      return tail
    }

    function glyphFor(status) {
      if (status === 'running' || status === 'stopping') {
        return h('span', { className: 'bgp-glyph', 'aria-hidden': 'true' },
          h('span', { className: 'bgp-spinner' }))
      }
      const circle = { cx: 8, cy: 8, r: 6, stroke: 'currentColor', strokeWidth: 1.4, opacity: 0.4 }
      const wrapSvg = (...children) => h('span', { className: 'bgp-glyph', 'aria-hidden': 'true' },
        h('svg', { viewBox: '0 0 16 16', fill: 'none' }, ...children))
      if (status === 'completed') {
        return wrapSvg(
          h('circle', circle),
          h('path', {
            d: 'M5.1 8.2 7.15 10.25 11 6.4',
            stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
          }))
      }
      if (status === 'failed') {
        return wrapSvg(
          h('circle', circle),
          h('path', {
            d: 'm5.75 5.75 4.5 4.5m0-4.5-4.5 4.5',
            stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
          }))
      }
      if (status === 'killed') {
        return wrapSvg(
          h('circle', circle),
          h('path', { d: 'M5.5 8h5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
      }
      return wrapSvg(
        h('circle', circle),
        h('circle', { cx: 8, cy: 8, r: 2, fill: 'currentColor' }))
    }

    function chevron(className) {
      return h('svg', { className, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('path', {
          d: 'm4 6 4 4 4-4',
          stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
    }

    function formatBalance(raw, currency) {
      const symbol = currency === 'USD' ? '$' : '¥'
      const text = String(raw == null ? '' : raw).trim()
      const value = Number(text)
      if (!Number.isFinite(value)) return text || '—'
      if (value === 0) return `${symbol}0.00`
      const negative = value < 0
      const absoluteText = negative ? text.replace(/^[-+]/, '') : text.replace(/^\+/, '')
      const [integerPart, fractionPart = ''] = absoluteText.split('.')
      const integer = /^\d+$/.test(integerPart) ? integerPart : String(Math.trunc(Math.abs(value)))
      const fraction = /^\d*$/.test(fractionPart) ? fractionPart.slice(0, 2).padEnd(2, '0') : '00'
      const grouped = integer.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      if (negative) return Math.abs(value) < 0.01 ? `-${symbol}0.01` : `-${symbol}${grouped}.${fraction}`
      if (Math.abs(value) < 0.01) return `<${symbol}0.01`
      return `${symbol}${grouped}.${fraction}`
    }

    function balanceTextOf(balance, t) {
      if (balance && balance.phase === 'ready' && Array.isArray(balance.wallets) && balance.wallets.length > 0) {
        return balance.wallets.map(wallet => formatBalance(wallet.balance, wallet.currency)).join(' · ')
      }
      if (balance && balance.phase === 'loading') return t('balance.loading')
      if (balance && balance.phase === 'signed-out') return t('balance.signedOut')
      return t('balance.unavailable')
    }

    const DEEPSEEK_PRICES_CNY = {
      'deepseek-flash': { cacheHit: [0.02, 0.04], cacheMiss: [1, 2], output: [4, 8] },
      'deepseek-v4-flash': { cacheHit: [0.02, 0.04], cacheMiss: [1, 2], output: [4, 8] },
      'deepseek-v4-flash-vision-exp': { cacheHit: [0.02, 0.04], cacheMiss: [1, 2], output: [4, 8] },
      'deepseek-v4-pro': { cacheHit: [0.15, 0.30], cacheMiss: [4.5, 9], output: [13.5, 27] },
    }

    // Full-day public holidays from the State Council schedules for 2025 and 2026.
    // Weekend make-up workdays remain off-peak because DeepSeek's rule only names
    // Monday–Friday as eligible for peak pricing.
    const CHINA_PUBLIC_HOLIDAYS = (() => {
      const dates = new Set()
      const ranges = [
        ['2025-01-01', '2025-01-01'],
        ['2025-01-28', '2025-02-04'],
        ['2025-04-04', '2025-04-06'],
        ['2025-05-01', '2025-05-05'],
        ['2025-05-31', '2025-06-02'],
        ['2025-10-01', '2025-10-08'],
        ['2026-01-01', '2026-01-03'],
        ['2026-02-15', '2026-02-23'],
        ['2026-04-04', '2026-04-06'],
        ['2026-05-01', '2026-05-05'],
        ['2026-06-19', '2026-06-21'],
        ['2026-09-25', '2026-09-27'],
        ['2026-10-01', '2026-10-07'],
      ]
      for (const [start, end] of ranges) {
        const cursor = new Date(`${start}T00:00:00Z`)
        const last = new Date(`${end}T00:00:00Z`)
        while (cursor <= last) {
          dates.add(cursor.toISOString().slice(0, 10))
          cursor.setUTCDate(cursor.getUTCDate() + 1)
        }
      }
      return dates
    })()

    function isPeakPricingNow(now) {
      if (!Number.isFinite(now)) return false
      const beijing = new Date(now + 8 * 60 * 60 * 1000)
      if (CHINA_PUBLIC_HOLIDAYS.has(beijing.toISOString().slice(0, 10))) return false
      const day = beijing.getUTCDay()
      const hour = beijing.getUTCHours() + beijing.getUTCMinutes() / 60
      return day >= 1 && day <= 5 && ((hour >= 9 && hour < 12) || (hour >= 14 && hour < 18))
    }

    function amountOf(value) {
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
    }

    function amountsFromBucket(bucket) {
      const source = bucket || {}
      return {
        uncached: amountOf(source.uncached ?? source.uncachedInputTokens),
        cacheRead: amountOf(source.cacheRead ?? source.cacheReadTokens),
        cacheWrite: amountOf(source.cacheWrite ?? source.cacheWriteTokens),
        output: amountOf(source.output ?? source.outputTokens),
      }
    }

    function tokenTotal(amounts) {
      return amounts.uncached + amounts.cacheRead + amounts.cacheWrite + amounts.output
    }

    function costOfAmounts(amounts, rates, peak) {
      const index = peak ? 1 : 0
      return (
        (amounts.uncached + amounts.cacheWrite) * rates.cacheMiss[index]
        + amounts.cacheRead * rates.cacheHit[index]
        + amounts.output * rates.output[index]
      ) / 1_000_000
    }

    function isDeepseekProvider(provider) {
      return typeof provider === 'string' && provider.toLowerCase().includes('deepseek')
    }

    // The dsh-context plugin publishes per-request usage buckets by Beijing-time
    // band and model through the contextActivity projection. When it is present,
    // use those buckets so a conversation that crosses peak/off-peak periods is
    // priced per request instead of applying one current band to every token.
    function estimateCostFromActivity(activity) {
      const days = activity && typeof activity === 'object' ? activity.days : undefined
      if (!days || typeof days !== 'object') return null
      const bands = {
        peak: { cost: 0, tokens: 0 },
        off: { cost: 0, tokens: 0 },
      }
      let hasPricedUsage = false
      let hasUnknownDeepseekModel = false
      let partial = false
      for (const [date, day] of Object.entries(days)) {
        const costByProvider = day && typeof day === 'object' ? day.cost : undefined
        if (!costByProvider || typeof costByProvider !== 'object') continue
        const holiday = CHINA_PUBLIC_HOLIDAYS.has(date)
        for (const [provider, models] of Object.entries(costByProvider)) {
          if (!models || typeof models !== 'object') continue
          for (const [model, split] of Object.entries(models)) {
            if (!split || typeof split !== 'object') continue
            for (const sourceBand of ['peak', 'off']) {
              const bucket = split[sourceBand]
              if (!bucket || typeof bucket !== 'object') continue
              const amounts = amountsFromBucket(bucket)
              const tokens = tokenTotal(amounts)
              if (tokens === 0) continue
              if (!isDeepseekProvider(provider)) {
                partial = true
                continue
              }
              const rates = DEEPSEEK_PRICES_CNY[model]
              if (!rates) {
                hasUnknownDeepseekModel = true
                continue
              }
              const band = holiday ? 'off' : sourceBand
              hasPricedUsage = true
              bands[band].cost += costOfAmounts(amounts, rates, band === 'peak')
              bands[band].tokens += tokens
            }
          }
        }
      }
      if (!hasPricedUsage || hasUnknownDeepseekModel) return null
      return {
        cost: bands.peak.cost + bands.off.cost,
        source: 'activity',
        peakCost: bands.peak.cost,
        offCost: bands.off.cost,
        peakTokens: bands.peak.tokens,
        offTokens: bands.off.tokens,
        partial,
      }
    }

    function estimateConversationCost(usage, modelSelection, now, activity) {
      const fromActivity = estimateCostFromActivity(activity)
      if (fromActivity !== null) return fromActivity
      if (!usage || !modelSelection) return null
      const selection = modelSelection.lastUsed || modelSelection.next || modelSelection.pending
      if (!selection || typeof selection.provider !== 'string' || typeof selection.model !== 'string') return null
      if (!isDeepseekProvider(selection.provider)) return null
      const rates = DEEPSEEK_PRICES_CNY[selection.model]
      if (!rates) return null
      const amounts = amountsFromBucket(usage)
      const peak = isPeakPricingNow(now)
      const peakCost = costOfAmounts(amounts, rates, true)
      const offCost = costOfAmounts(amounts, rates, false)
      return {
        cost: peak ? peakCost : offCost,
        source: 'aggregate',
        peakCost,
        offCost,
        peakTokens: 0,
        offTokens: 0,
        currentBand: peak ? 'peak' : 'off',
        model: selection.model,
        peak,
        partial: false,
      }
    }

    function formatApproxCost(amount) {
      if (!(amount > 0)) return '¥0.00'
      if (amount < 0.005) return '¥0.01'
      return `¥${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
    }

    function createBalanceStore() {
      let snapshot = { phase: 'unavailable', wallets: [] }
      const listeners = new Set()
      let disposed = false
      return {
        refresh: () => {},
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set(next) {
          if (disposed) return
          const previous = snapshot
          if (previous.phase === next.phase
            && previous.wallets.length === next.wallets.length
            && previous.wallets.every((wallet, index) => wallet.currency === next.wallets[index].currency && wallet.balance === next.wallets[index].balance)) return
          snapshot = next
          for (const listener of [...listeners]) listener()
        },
        dispose() {
          disposed = true
          listeners.clear()
        },
      }
    }

    function TaskRow({ item, now, open, onToggle, t }) {
      const { job, ratio, hint, output } = item
      const detailId = useId()
      const status = displayStatus(job)
      const statusLabel = t(`status.${status}`)
      const percent = ratio === null ? null : Math.round(ratio * 100)
      const elapsed = formatDuration((isLive(job) ? now : (job.finishedAt == null ? now : job.finishedAt)) - job.startedAt)
      const label = shortenLine(job.label, 120) || t('taskUntitled')
      const shortLabel = shortenLine(job.label, 46) || t('taskUntitled')
      const visibleOutput = outputTail(output)
      const taskAria = t('taskAria', {
        label: shortLabel,
        status: statusLabel,
        progress: percent === null ? t('progressUnknown') : `${percent}%`,
        action: t(open ? 'taskActionCollapse' : 'taskActionExpand'),
      })

      return h('li', { className: 'bgp-task', 'data-status': status, 'data-bgp-task': String(job.id) },
        h('button', {
          type: 'button',
          className: 'bgp-task-button',
          'aria-expanded': open,
          'aria-controls': open ? detailId : undefined,
          'aria-label': taskAria,
          onClick: onToggle,
        },
          h('span', { className: 'bgp-task-top' },
            glyphFor(status),
            h('span', { className: 'bgp-task-label', title: job.label }, label),
            percent === null
              ? null
              : h('span', { className: 'bgp-task-pct' }, `${percent}%`),
            chevron('bgp-task-chevron')),
          h('span', { className: 'bgp-task-track', 'aria-hidden': 'true' },
            h('span', {
              className: 'bgp-task-fill',
              'data-indeterminate': percent === null ? '' : undefined,
              style: percent === null ? undefined : { width: `${percent}%` },
            })),
          h('span', { className: 'bgp-task-meta' }, `${statusLabel} · ${t('elapsed', { time: elapsed })}`),
          hint === '' ? null : h('span', { className: 'bgp-task-hint', title: hint }, hint)),
        open
          ? h('div', { id: detailId, className: 'bgp-task-detail', 'data-bgp-detail': String(job.id) },
              h('div', null,
                h('span', { className: 'bgp-detail-label' }, t('command')),
                h('code', { className: 'bgp-command' }, job.label)),
              h('div', null,
                h('span', { className: 'bgp-detail-label' }, t('output')),
                h('pre', { className: visibleOutput === '' ? 'bgp-output bgp-empty' : 'bgp-output' },
                  visibleOutput === '' ? t('noOutput') : visibleOutput)))
          : null)
    }

    function formatTokenCount(tokens) {
      if (!Number.isFinite(tokens) || tokens <= 0) return '0'
      return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(tokens)
    }

    function CostDetail({ estimate, t }) {
      const sectionProps = {
        className: 'bgp-cost-detail',
        'data-bgp-cost-detail': '',
        'aria-label': t('cost.detailTitle'),
      }
      if (!estimate) {
        return h('section', Object.assign({}, sectionProps, { 'data-source': 'unavailable' }),
          h('div', { className: 'bgp-cost-detail-head' },
            h('span', { className: 'bgp-cost-detail-title' }, t('cost.detailTitle')),
            h('span', { className: 'bgp-cost-detail-total' }, t('cost.unavailable'))),
          h('p', { className: 'bgp-cost-detail-note' }, t('cost.detailUnavailable')))
      }
      const actual = estimate.source === 'activity'
      const band = (key, label, cost, tokens) => h('div', {
        className: 'bgp-cost-band',
        'data-band': key,
      },
        h('span', { className: 'bgp-cost-band-label' }, label),
        h('span', { className: 'bgp-cost-band-value' }, formatApproxCost(cost)),
        actual
          ? h('span', { className: 'bgp-cost-band-meta' }, t('cost.tokens', { count: formatTokenCount(tokens) }))
          : null)
      return h('section', Object.assign({}, sectionProps, { 'data-source': estimate.source }),
        h('div', { className: 'bgp-cost-detail-head' },
          h('span', { className: 'bgp-cost-detail-title' }, t('cost.detailTitle')),
          h('span', { className: 'bgp-cost-detail-total' }, t('cost.approx', { value: formatApproxCost(estimate.cost) }))),
        h('div', { className: 'bgp-cost-bands' },
          band('peak', t(actual ? 'cost.peakUsed' : 'cost.peakAll'), estimate.peakCost, estimate.peakTokens),
          band('off', t(actual ? 'cost.offUsed' : 'cost.offAll'), estimate.offCost, estimate.offTokens)),
        h('p', { className: 'bgp-cost-detail-note' }, t(actual ? 'cost.noteActivity' : 'cost.noteAggregate')),
        estimate.partial ? h('p', { className: 'bgp-cost-detail-note' }, t('cost.partialNote')) : null)
    }

    function ProgressCard({ sessionId, useBackgroundJobs, useAccountBalance, useProjection, watchRows, watchRosterStatus, observe, refreshBalance, t }) {
      const rows = useBackgroundJobs(state => state.rows[String(sessionId)] || EMPTY_ROWS)
      const observed = useBackgroundJobs(state => state.observed)
      const balance = useAccountBalance(state => state)
      const tokenUsage = useProjection('tokenUsage')
      const modelSelection = useProjection('modelSelection')
      const contextActivity = useProjection('contextActivity')
      const [expanded, setExpanded] = useState(false)
      const [selectedId, setSelectedId] = useState(null)
      const [rosterPhase, setRosterPhase] = useState('connecting')
      const [, forceTick] = useState(0)
      const hadLive = useRef(false)
      const listId = useId()

      useEffect(() => watchRows(sessionId), [sessionId, watchRows])
      useEffect(() => {
        setRosterPhase('connecting')
        return watchRosterStatus(sessionId, phase => {
          setRosterPhase(current => current === phase ? current : phase)
        })
      }, [sessionId, watchRosterStatus])

      const items = useMemo(() => rows.map(job => {
        const observation = observed[String(job.id)]
        const output = observation && typeof observation.text === 'string' ? observation.text : ''
        return Object.assign({ job, output }, analyzeJob(job, output))
      }), [rows, observed])

      const now = Date.now()
      const visible = items.filter(item => {
        const job = item.job
        if (isLive(job)) {
          const waitMs = item.ratio === null ? UNMEASURED_SHOW_AFTER_MS : SHOW_AFTER_MS
          return now - job.startedAt >= waitMs
        }
        const endedAt = job.finishedAt == null ? job.startedAt : job.finishedAt
        return now >= endedAt && now - endedAt <= DONE_HOLD_MS
      })
      const liveItems = items.filter(item => isLive(item.job))
      const liveExists = liveItems.length > 0
      const displayItems = visible
      const noTasks = displayItems.length === 0
      const standby = noTasks && rosterPhase === 'ready'
      const rosterLost = noTasks && rosterPhase === 'lost'
      const visibleLive = visible.filter(item => isLive(item.job))
      const settleDeadline = !noTasks && !liveExists
        ? Math.min(...visible.map(item => {
            const endedAt = item.job.finishedAt == null ? item.job.startedAt : item.job.finishedAt
            return endedAt + DONE_HOLD_MS
          }))
        : null

      useEffect(() => {
        if (!liveExists) return undefined
        const timer = setInterval(() => forceTick(value => value + 1), TICK_MS)
        return () => clearInterval(timer)
      }, [liveExists])

      useEffect(() => {
        if (hadLive.current && !liveExists) refreshBalance()
        hadLive.current = liveExists
      }, [liveExists, refreshBalance])

      useEffect(() => {
        if (settleDeadline === null) return undefined
        const timer = setTimeout(
          () => forceTick(value => value + 1),
          Math.max(0, settleDeadline - Date.now()) + 25,
        )
        return () => clearTimeout(timer)
      }, [settleDeadline])

      useEffect(() => {
        if (noTasks) {
          setExpanded(false)
          setSelectedId(null)
        }
      }, [noTasks])

      useEffect(() => {
        if (selectedId !== null && !displayItems.some(item => String(item.job.id) === selectedId)) {
          setSelectedId(null)
        }
      }, [displayItems, selectedId])

      const liveIds = []
      const liveKeys = []
      for (const item of items) {
        if (isLive(item.job)) {
          liveIds.push(item.job.id)
          liveKeys.push(String(item.job.id))
        }
      }
      liveKeys.sort()
      const selectedIsKnown = selectedId !== null && items.some(item => String(item.job.id) === selectedId)
      const monitorKey = `${liveKeys.join('|')}::${selectedIsKnown ? selectedId : ''}`
      const monitorIds = liveIds.slice()
      if (selectedIsKnown && !monitorIds.some(id => String(id) === selectedId)) monitorIds.push(selectedId)

      useEffect(() => {
        const releases = monitorIds.map(id => observe(sessionId, id))
        return () => { for (const release of releases) release() }
      }, [sessionId, observe, monitorKey])

      let tone = 'standby'
      let totalRatio = null
      if (noTasks) {
        tone = rosterLost ? 'error' : standby ? 'standby' : 'connecting'
      } else if (visibleLive.length > 0) {
        tone = 'active'
        const measured = visibleLive.map(item => item.ratio).filter(value => value !== null)
        if (measured.length > 0) {
          totalRatio = measured.reduce((sum, value) => sum + value, 0) / measured.length
          if (measured.length < liveItems.length) totalRatio = Math.min(totalRatio, 0.99)
        }
      } else {
        totalRatio = 1
        if (displayItems.some(item => displayStatus(item.job) === 'failed')) tone = 'error'
        else if (displayItems.some(item => item.job.status === 'killed')) tone = 'idle'
        else tone = 'success'
      }

      const percent = totalRatio === null ? null : Math.min(100, Math.max(0, Math.round(totalRatio * 100)))
      const terminalFailed = !noTasks && visibleLive.length === 0 && displayItems.some(item => displayStatus(item.job) === 'failed')
      const terminalKilled = !noTasks && visibleLive.length === 0 && !terminalFailed && displayItems.some(item => item.job.status === 'killed')
      const terminalLabel = terminalFailed ? t('summaryFailed') : terminalKilled ? t('summaryStopped') : null
      const indeterminate = !noTasks && visibleLive.length > 0 && totalRatio === null
      const valueText = noTasks
        ? (rosterLost ? t('disconnected') : standby ? t('idle') : t('syncing'))
        : terminalLabel !== null
          ? terminalLabel
          : percent === null
            ? t('waitingProgress')
            : `${percent}%`
      const countText = noTasks ? '' : t(displayItems.length === 1 ? 'count.one' : 'count.many', { count: displayItems.length })
      const actionText = expanded ? t('collapse') : t('expand')
      const qualitative = noTasks || percent === null || terminalLabel !== null
      const toneStatus = noTasks
        ? (rosterLost ? 'failed' : standby ? 'idle' : 'running')
        : tone === 'active' ? 'running' : tone === 'error' ? 'failed' : tone === 'idle' ? 'killed' : 'completed'
      const fillWidth = noTasks ? 0 : percent === null ? 38 : percent
      const summaryAria = noTasks
        ? t(rosterLost ? 'lostAria' : standby ? 'idleAria' : 'syncAria', { action: actionText })
        : t('summaryAria', { value: valueText, count: countText, action: actionText })
      const balanceText = balanceTextOf(balance, t)
      const costEstimate = estimateConversationCost(tokenUsage, modelSelection, now, contextActivity)
      const costText = costEstimate ? t('cost.approx', { value: formatApproxCost(costEstimate.cost) }) : t('cost.unavailable')
      const costTitle = costEstimate
        ? t(costEstimate.source === 'activity' ? 'cost.hintActivity' : 'cost.hintAggregate')
        : t('cost.unavailable')
      const summaryAriaWithBalance = `${summaryAria} · ${t('balance.label')} ${balanceText} · ${t('cost.label')} ${costText}`
      const announceKind = noTasks
        ? (rosterLost ? 'lost' : standby ? 'idle' : 'syncing')
        : visibleLive.length > 0 ? 'running' : terminalFailed ? 'failed' : terminalKilled ? 'killed' : 'completed'
      const announceText = t(`announce.${announceKind}`, { count: displayItems.length })
      const emptyText = rosterLost ? t('syncHint') : standby ? t('empty') : t('syncHint')
      const progressAttrs = noTasks
        ? { 'aria-hidden': 'true' }
        : {
            role: 'progressbar',
            'aria-label': t('total'),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': percent === null ? undefined : percent,
            'aria-valuetext': percent === null
              ? t('indeterminate')
              : terminalLabel !== null ? `${percent}% (${terminalLabel})` : `${percent}%`,
          }

      const toggleExpanded = () => {
        if (expanded) {
          setExpanded(false)
          setSelectedId(null)
        } else {
          setExpanded(true)
        }
      }

      return h(React.Fragment, null,
        h('style', { key: 'bgp-style' }, CSS),
        h('section', {
          key: 'bgp-root',
          className: 'bgp-root',
          'aria-label': t('region'),
          'data-bgp': 'root',
          'data-tone': tone,
          'data-compact': noTasks ? '' : undefined,
          'data-expanded': expanded ? '' : undefined,
        },
          h('span', { className: 'bgp-sr-only', role: 'status', 'aria-live': 'polite' }, announceText),
          h('div', { className: 'bgp-card' },
            h('button', {
              type: 'button',
              className: 'bgp-summary',
              'aria-expanded': expanded,
              'aria-controls': listId,
              'aria-label': summaryAriaWithBalance,
              title: actionText,
              onClick: toggleExpanded,
            },
              glyphFor(toneStatus),
              h('span', { className: 'bgp-title' }, t('total')),
              h('span', Object.assign({
                className: 'bgp-track',
                'data-indeterminate': indeterminate ? '' : undefined,
              }, progressAttrs),
                h('span', { className: 'bgp-fill', style: { width: `${fillWidth}%` } })),
              h('span', {
                className: 'bgp-percent',
                'data-qualitative': qualitative ? '' : undefined,
              }, valueText),
              noTasks ? null : h('span', { className: 'bgp-count' }, countText),
              h('span', { className: 'bgp-balance', title: balanceText, 'data-state': balance.phase || 'unavailable' },
                h('span', { className: 'bgp-balance-label' }, t('balance.label')),
                h('span', { className: 'bgp-balance-value', title: balanceText }, balanceText)),
              h('span', {
                className: 'bgp-cost',
                title: costTitle,
                'data-state': costEstimate ? 'ready' : 'unavailable',
              },
                h('span', { className: 'bgp-cost-label' }, t('cost.label')),
                h('span', { className: 'bgp-cost-value' }, costText)),
              chevron('bgp-chevron')),
            expanded
              ? h('div', { id: listId, className: 'bgp-panel', 'data-bgp-panel': '' },
                  h(CostDetail, { estimate: costEstimate, t }),
                  !noTasks
                    ? h(React.Fragment, null,
                        h('ul', { className: 'bgp-list' },
                          displayItems.map(item => {
                            const id = String(item.job.id)
                            return h(TaskRow, {
                              key: id,
                              item,
                              now,
                              open: selectedId === id,
                              onToggle: () => setSelectedId(current => current === id ? null : id),
                              t,
                            })
                          })),
                        h('div', { className: 'bgp-foot' }, t('footnote')))
                    : h('div', { className: 'bgp-empty-state' }, emptyText))
              : null))
      )
    }

    return {
      inject: ['slots', 'jobs', 'locale', 'remote', 'remote:job'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'background-progress: dictionaries')
        const jobsSource = ctx.jobs.state
        const jobRemote = ctx.remote.job
        const watchRows = sessionId => ctx.jobs.watchRows(sessionId)
        const observe = (sessionId, jobId) => ctx.jobs.observe(sessionId, jobId)
        const watchRosterStatus = (sessionId, onPhase) => {
          const abort = new AbortController()
          let stopped = false
          let retry = null
          const open = () => {
            if (stopped) return
            void (async () => {
              try {
                for await (const frame of jobRemote.list({ sessionId }, abort.signal)) {
                  if (stopped) return
                  onPhase('ready')
                }
              } catch {}
              if (stopped) return
              onPhase('lost')
              retry = setTimeout(open, 1500)
            })()
          }
          open()
          return () => {
            stopped = true
            abort.abort()
            if (retry !== null) clearTimeout(retry)
          }
        }
        const balance = createBalanceStore()
        const refreshBalance = () => { balance.refresh() }
        ctx.effect(() => () => balance.dispose(), 'background-progress: balance lifetime')
        ctx.inject(['accountUi', 'remote', 'remote:account'], scope => {
          let active = true
          let request = 0
          const read = async () => {
            const current = ++request
            const ui = scope.accountUi
            const state = ui.getSnapshot()
            if (state.failed) {
              balance.set({ phase: 'unavailable', wallets: [] })
              return
            }
            if (state.view === undefined) {
              balance.set({ phase: 'loading', wallets: [] })
              return
            }
            if (state.view.status !== 'credential-stored') {
              balance.set({ phase: 'signed-out', wallets: [] })
              return
            }
            try {
              const result = await scope.remote.account.getBalance(ui.clientMetadata(scope.locale.getSnapshot().active))
              if (!active || current !== request) return
              if (!result.ok) {
                balance.set({ phase: 'unavailable', wallets: [] })
                return
              }
              if (result.value === null) {
                balance.set({ phase: 'signed-out', wallets: [] })
                return
              }
              if (result.value.status !== 'ready' || result.value.value.length === 0) {
                balance.set({ phase: 'unavailable', wallets: [] })
                return
              }
              balance.set({
                phase: 'ready',
                wallets: result.value.value.map(wallet => ({ currency: wallet.currency, balance: wallet.balance })),
              })
            } catch {
              if (active && current === request) balance.set({ phase: 'unavailable', wallets: [] })
            }
          }
          const refresh = () => { void read() }
          scope.effect(() => {
            balance.set({ phase: 'loading', wallets: [] })
            balance.refresh = refresh
            const offChange = scope.on('account-ui/change', refresh)
            const offRefresh = scope.on('account-ui/refresh', refresh)
            const onFocus = () => { refresh() }
            const onVisibility = () => { if (document.visibilityState === 'visible') refresh() }
            window.addEventListener('focus', onFocus)
            document.addEventListener('visibilitychange', onVisibility)
            refresh()
            return () => {
              active = false
              request += 1
              window.removeEventListener('focus', onFocus)
              document.removeEventListener('visibilitychange', onVisibility)
              if (typeof offChange === 'function') offChange()
              if (typeof offRefresh === 'function') offRefresh()
              if (balance.refresh === refresh) balance.refresh = () => {}
              balance.set({ phase: 'unavailable', wallets: [] })
            }
          }, 'background-progress: account balance')
        })
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'background-progress',
          order: 30,
          locale: NS,
          inject: () => ({
            hooks: { backgroundJobs: jobsSource, accountBalance: balance },
            watchRows,
            watchRosterStatus,
            observe,
            refreshBalance,
          }),
        }, ProgressCard))
      },
      __test: {
        CHINA_PUBLIC_HOLIDAYS, analyzeJob, balanceTextOf, estimateConversationCost, estimateCostFromActivity,
        formatApproxCost, formatBalance, formatDuration, formatTokenCount, isPeakPricingNow, parseCurlPercent,
        parseFraction, parsePercent, progressFromText, stripTerminal,
      },
    }
  },
})
