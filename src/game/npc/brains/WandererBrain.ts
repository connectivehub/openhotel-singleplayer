import type { NpcBrain, NpcContext } from '../NpcBrain'

/**
 * Wanders around its spawn point. Used for ambient users that do not talk,
 * and as a template for scripted/moving NPCs.
 */
export class WandererBrain implements NpcBrain {
  readonly id = 'wanderer'

  private nextMoveAt = 0
  private home = { x: 0, y: 0 }

  onSpawn(ctx: NpcContext) {
    this.home = { x: ctx.npc.model.x, y: ctx.npc.model.y }
    this.nextMoveAt = Date.now() + 4000 + Math.random() * 4000
  }

  onTick(now: number, ctx: NpcContext) {
    if (now < this.nextMoveAt) return

    this.nextMoveAt = now + 6000 + Math.random() * 9000

    if (ctx.npc.isWalking || ctx.npc.destroyed) return

    const radius = ctx.definition.wanderRadius ?? 3
    const tile = ctx.engine.randomWalkableTileNear(this.home.x, this.home.y, radius)
    if (!tile) return

    ctx.walkTo(tile.x, tile.y)
  }
}
