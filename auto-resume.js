/**
 * Background-job auto-resume (Host half).
 *
 * The bundle's patch puts the built-in tool-jobs completion notices on the
 * quiet/injection lane. This plugin takes over only the successful, idle-owner
 * wakeup: one follow-up turn per successful job, bounded by a consecutive-wake
 * budget that a real user message resets. Failures, cancellations, teardown
 * settlements and jobs whose result a live waiter already collected never wake
 * an owner from here.
 */
import { randomUUID } from 'node:crypto'

export const inject = ['jobs', 'agents']

export function isSuccessfulJob(job) {
  return job !== null
    && typeof job === 'object'
    && job.status === 'completed'
    && (job.exitCode === undefined || job.exitCode === 0)
}

function resumeText(job) {
  const label = typeof job.label === 'string'
    ? job.label.replace(/\s+/g, ' ').trim().slice(0, 96)
    : ''
  const named = label === '' ? '' : `（${label}）`
  return [
    '[后台任务自动续做]',
    `后台任务 ${job.id}${named} 已成功结束。`,
    '请结合任务完成通知和当前会话，继续完成之前因为等待这个任务而暂停的未完成工作。',
    '不要重复已经完成的步骤；如果所有待办都已完成，请直接简要收尾。',
  ].join('\n')
}

export function apply(ctx, config = {}) {
  if (config.enabled !== true) return
  const rawLimit = Number(config.maxConsecutiveResumes)
  const limit = Number.isSafeInteger(rawLimit) && rawLimit >= 0 ? rawLimit : 3
  const rawMinRuntimeMs = Number(config.minRuntimeMs)
  const minRuntimeMs = Number.isFinite(rawMinRuntimeMs) && rawMinRuntimeMs > 0 ? rawMinRuntimeMs : 0
  const resumedJobs = new Set()
  const spentWakes = new WeakMap()
  const agents = ctx.agents
  const jobs = ctx.jobs

  ctx.effect(() => ctx.on('agent/inbox/claimed', ({ agent, message }) => {
    // Only a real user-authored claim refills the budget. A message this
    // plugin queued itself has a different source kind.
    if (message?.source?.kind === 'user') spentWakes.delete(agent)
  }), 'auto-resume: user wake budget')

  ctx.effect(() => jobs.events.subscribe({ owners: 'all' }, event => {
    if (event.type !== 'settled' || event.job.owner === undefined) return
    if (event.cause === 'teardown' || event.awaited === true) return
    if (!isSuccessfulJob(event.job)) return
    if (minRuntimeMs > 0 && typeof event.job.startedAt === 'number' && typeof event.job.finishedAt === 'number'
      && event.job.finishedAt - event.job.startedAt < minRuntimeMs) return
    const id = String(event.job.id)
    if (resumedJobs.has(id)) return
    const owner = agents.get(event.job.owner)
    if (owner === undefined || owner.status !== 'idle') return
    const spent = spentWakes.get(owner) ?? 0
    if (spent >= limit) return

    const message = {
      id: randomUUID(),
      role: 'user',
      content: [{ type: 'text', text: resumeText(event.job) }],
      source: { kind: 'background-auto-resume' },
    }
    try {
      owner.followup(message)
    } catch (error) {
      console.warn('[background-auto-resume] could not wake owner for job', id, error)
      return
    }
    resumedJobs.add(id)
    spentWakes.set(owner, spent + 1)
  }), 'auto-resume: settled-job listener')
}
