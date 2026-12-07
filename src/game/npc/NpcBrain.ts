import type { RoomEngine } from '../room/Room.engine'
import type { RoomUser } from '../room/users/RoomUser'
import type { NpcDefinition } from '../../world/rooms'

export interface NpcContext {
  npc: RoomUser
  engine: RoomEngine
  definition: NpcDefinition
  roomId: string
  /** Make the NPC talk: chat bubble plus chat log entry. */
  say(text: string): void
  /** Walk to a tile if a path exists. */
  walkTo(x: number, y: number): void
  /** Play a one-shot avatar action (dance, wave...). */
  emote(action: string, duration?: number): void
  player(): RoomUser | null
}

/**
 * A brain is the only thing an NPC needs. Swap brains to change behaviour,
 * including an HTTP/LLM brain later: call ctx.say with the model's answer.
 */
export interface NpcBrain {
  readonly id: string
  onSpawn?(ctx: NpcContext): void
  onPlayerMessage?(text: string, ctx: NpcContext): void
  onTick?(now: number, ctx: NpcContext): void
}
