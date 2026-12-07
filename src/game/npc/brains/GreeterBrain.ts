import type { NpcBrain, NpcContext } from '../NpcBrain'

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function matches(text: string, keywords: string[]) {
  const normalized = text.toLowerCase()
  return keywords.some(keyword => normalized.includes(keyword))
}

/**
 * Preprogrammed dialogue from the room definition. It answers on a short
 * delay so the conversation does not feel instant.
 */
export class GreeterBrain implements NpcBrain {
  readonly id = 'greeter'

  private greeted = false
  private timers = new Set<ReturnType<typeof setTimeout>>()

  onSpawn(ctx: NpcContext) {
    if (this.greeted) return
    this.greeted = true

    const lines = ctx.definition.dialog?.greeting || []
    if (!lines.length) return

    this.respond(ctx, pick(lines), 600)
  }

  onPlayerMessage(text: string, ctx: NpcContext) {
    const dialog = ctx.definition.dialog || {}
    const line = text.trim()
    if (!line) return

    if (matches(line, ['dance', 'emote'])) {
      ctx.emote('dance', 2600)
    }

    if (matches(line, ['bye', 'goodbye', 'cya', 'see you'])) {
      const farewell = dialog.farewell || []
      if (farewell.length) this.respond(ctx, pick(farewell), 500)
      return
    }

    const answer = (dialog.answers || []).find(entry => matches(line, entry.match))

    if (answer) {
      this.respond(ctx, pick(answer.replies), 700)
      return
    }

    const unknown = dialog.unknown || []
    if (unknown.length) this.respond(ctx, pick(unknown), 700)
  }

  private respond(ctx: NpcContext, text: string, delay: number) {
    const timer = setTimeout(() => {
      this.timers.delete(timer)
      // The user might have left the room before the answer landed.
      if (ctx.npc.destroyed) return
      ctx.say(text)
    }, delay)

    this.timers.add(timer)
  }

  dispose() {
    this.timers.forEach(timer => clearTimeout(timer))
    this.timers.clear()
  }
}
