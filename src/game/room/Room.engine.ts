import * as PIXI from 'pixi.js'
import { Container } from 'pixi.js'
import { Provider } from 'injets'
import { EventEmitter } from 'events'
import { Matrix } from '../../engine/lib/util/Matrix'
import { RoomImager } from '../imager/room.imager'
import { IsoPoint, IsoPointObject } from '../../engine/lib/IsoPoint'
import { RoomModel } from './types/room.model'
import { AvatarImager } from '../imager/avatar/human-imager'
import { RoomUser } from './users/RoomUser'
import { PRIORITY } from './room.constants'
import { FloorRenderer } from './floor/FloorRenderer'
import { WallRenderer } from './wall/WallRenderer'
import { IUserModel } from '../users/types'
import { ApplicationProvider } from '../pixi/application.provider'
import { PathTile, findPath } from './walk/Pathfinder'
import { createBrain } from '../npc/brains'
import { NpcBrain, NpcContext } from '../npc/NpcBrain'
import { NpcDefinition, RoomDefinition } from '../../world/rooms'

interface NpcEntry {
  brain: NpcBrain
  ctx: NpcContext
}

@Provider()
export class RoomEngine {
  public container: Container
  public heightmap: Matrix<number>
  public floorRenderer: FloorRenderer
  public wallRenderer: WallRenderer
  public readonly events = new EventEmitter()

  private users = new Map<string, RoomUser>()
  private npcs = new Map<string, NpcEntry>()
  private furniture: Array<{ itemId: number; x: number; y: number }> = []
  private tickAccumulator = 0
  public playerId: string | null = null

  constructor(
    public readonly appProvider: ApplicationProvider,
    public readonly roomImager: RoomImager,
    public readonly avatarImager: AvatarImager,
  ) {
    this.appProvider.app.ticker.add(delta => this.tick(delta))
  }

  get currentUser(): RoomUser | null {
    return this.playerId ? this.users.get(this.playerId) || null : null
  }

  getUsers(): RoomUser[] {
    return [...this.users.values()]
  }

  calcZIndex({ x, y, z }: IsoPointObject, priority = 1) {
    return (x + y + z) * priority
  }

  /** Renders the room shell: walls, floor and the initial users. */
  async init(roomModel: RoomModel) {
    this.users.forEach(user => user.destroy())
    this.users.clear()
    this.npcs.clear()

    this.container = new Container()
    this.heightmap = roomModel.heightmap
    this.furniture = roomModel.furniture || []
    this.container.sortableChildren = true
    this.renderWalls(roomModel)
    this.renderFloor()

    for (const userModel of Object.values(roomModel.roomUserDictionary)) {
      await this.addUser(userModel)
    }

    await this.putFurni()
    this.container.sortChildren()
    this.centerCamera()
  }

  /**
   * Frame the room on screen. Wide viewports show the whole isometric room;
   * narrow (portrait phone) ones keep a readable zoom and follow the player so
   * the avatar is never lost off-screen, leaving the rest to panning.
   */
  centerCamera() {
    const width = this.heightmap.width
    const height = this.heightmap.height
    const maxZ = this.heightmap.reduce((max, z) => Math.max(max, z || 0), 1)

    const center = {
      x: ((width - 1) / 2 - (height - 1) / 2) * 32,
      y: ((width - 1) / 2 + (height - 1) / 2) * 16 - (maxZ - 1) * 16,
    }

    // A floor tile is 64x32 on screen (an isometric 32x32 cube), so the room
    // diamond is (width + height) * 32 wide and half that tall.
    const roomWidth = (width + height) * 32
    const roomHeight = (width + height) * 16 + maxZ * 32
    const screen = this.appProvider.app.screen
    // Leave the bottom strip for the toolbar and chat bar.
    const usableHeight = screen.height - 150

    const fitAll = Math.min(screen.width / (roomWidth + 80), usableHeight / (roomHeight + 100))
    const fitsRoom = fitAll >= 0.8

    const zoom = fitsRoom
      ? Math.min(1.2, fitAll)
      : Math.max(0.7, Math.min(1, fitAll * 1.7))

    const player = this.currentUser
    const target = fitsRoom || !player ? center : player.iso.toPoint()

    this.appProvider.focusOn(target, zoom)
  }

  private renderWalls(roomModel: RoomModel) {
    this.wallRenderer = new WallRenderer(this)
    this.wallRenderer.renderWalls(roomModel.door)
  }

  private renderFloor() {
    this.floorRenderer = new FloorRenderer(this)
    this.floorRenderer.renderFloor()
  }

  /** Place a few furniture sprites from the existing furniture sheets. */
  private async putFurni() {
    if (!this.furniture.length) return

    // The only sheet shipped with the project is the noob plant (item 2).
    const baseTexture = PIXI.Texture.from('resources/furniture/default/2/sheet.png')
    const frame = new PIXI.Rectangle(43, 1, 19, 37)

    for (const item of this.furniture) {
      const z = this.heightmap.get(item.x, item.y) || 1
      const zPos = (z - 1) * 32 + 8
      const texture = new PIXI.Texture(baseTexture.baseTexture, frame)
      const sprite = new PIXI.Sprite(texture)
      const position = new IsoPoint(item.x * 32, item.y * 32, zPos)
      position.toPoint().copyTo(sprite.position)
      sprite.zIndex = this.calcZIndex(position, PRIORITY.FLOOR)
      this.container.addChild(sprite)
    }
  }

  async addUser(model: IUserModel): Promise<RoomUser> {
    const roomUser = new RoomUser(model, this)
    this.users.set(model.id, roomUser)
    this.container.addChild(roomUser.container)
    await roomUser.initSprite()
    return roomUser
  }

  async addNpc(definition: NpcDefinition, room: RoomDefinition) {
    const z = this.heightmap.get(definition.x, definition.y) || 1

    const user = await this.addUser({
      id: definition.id,
      name: definition.name,
      motto: definition.motto,
      look: definition.look,
      action: 'std',
      direction: (definition.direction ?? 4) as any,
      head_direction: (definition.direction ?? 4) as any,
      x: definition.x,
      y: definition.y,
      z,
    })

    const ctx: NpcContext = {
      npc: user,
      engine: this,
      definition,
      roomId: room.id,
      say: text => this.npcSay(definition.id, text),
      walkTo: (x, y) => this.walkUserTo(definition.id, x, y),
      emote: (action, duration) => user.emote(action, duration),
      player: () => this.currentUser,
    }

    const brain = createBrain(definition.brain)
    this.npcs.set(definition.id, { brain, ctx })

    // Give the sprite one tick to settle before the brain speaks.
    setTimeout(() => brain.onSpawn?.(ctx), 350)
  }

  async enterRoom(room: RoomDefinition, player: IUserModel) {
    this.events.emit('room:leave')

    const heightmap = Matrix.fromLegacyString(room.heightmap)
    const z = heightmap.get(room.spawn.x, room.spawn.y) || 1

    this.playerId = player.id

    await this.init({
      heightmap,
      door: room.door,
      furniture: room.furniture,
      roomUserDictionary: {
        [player.id]: {
          ...player,
          x: room.spawn.x,
          y: room.spawn.y,
          z,
          direction: 4,
          head_direction: 4,
        },
      },
    })

    for (const npc of room.npcs) {
      await this.addNpc(npc, room)
    }

    // Re-frame now the player exists (narrow screens centre on the avatar).
    this.centerCamera()

    this.events.emit('room:enter', room)
  }

  private isOccupied(x: number, y: number, exceptId?: string) {
    for (const user of this.users.values()) {
      if (user.model.id === exceptId) continue
      if (user.model.x === x && user.model.y === y) return true
    }
    return false
  }

  async walkUserTo(userId: string, x: number, y: number) {
    const user = this.users.get(userId)
    if (!user) return

    let target: PathTile | null = { x, y, z: this.heightmap.get(x, y) || 0 }
    if (!this.heightmap.get(x, y) || this.isOccupied(x, y, userId)) {
      target = this.nearestFreeTile(x, y, userId)
    }
    if (!target) return

    const path = findPath(
      this.heightmap,
      { x: user.model.x, y: user.model.y, z: user.model.z },
      target,
      (tileX, tileY) => this.isOccupied(tileX, tileY, userId),
    )

    if (!path.length) return

    user.walkPath(path)
    this.events.emit('user:walk', { userId, path })
  }

  walkCurrentUserTo(x: number, y: number) {
    if (!this.playerId) return
    this.walkUserTo(this.playerId, x, y)
  }

  private nearestFreeTile(x: number, y: number, exceptId: string): PathTile | null {
    for (let radius = 1; radius <= 3; radius++) {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
          const tx = x + dx
          const ty = y + dy
          const z = this.heightmap.get(tx, ty)
          if (!z) continue
          if (this.isOccupied(tx, ty, exceptId)) continue
          return { x: tx, y: ty, z }
        }
      }
    }
    return null
  }

  playerSay(text: string) {
    const user = this.currentUser
    if (!user) return

    user.say(text)
    this.events.emit('chat', {
      roomId: null,
      author: user.model.name,
      text,
      kind: 'player',
    })

    for (const { brain, ctx } of this.npcs.values()) {
      brain.onPlayerMessage?.(text, ctx)
    }
  }

  npcSay(npcId: string, text: string) {
    const user = this.users.get(npcId)
    if (!user) return

    user.say(text)
    this.events.emit('chat', {
      roomId: null,
      author: user.model.name,
      text,
      kind: 'npc',
    })
  }

  async updateLook(look: string) {
    await this.currentUser?.setLook(look)
  }

  /** A random walkable tile inside a radius, used by wandering NPCs. */
  randomWalkableTileNear(x: number, y: number, radius: number): PathTile | null {
    const candidates: PathTile[] = []

    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        if (!dx && !dy) continue
        const tx = x + dx
        const ty = y + dy
        const z = this.heightmap.get(tx, ty)
        if (!z || this.isOccupied(tx, ty)) continue
        candidates.push({ x: tx, y: ty, z })
      }
    }

    if (!candidates.length) return null
    return candidates[Math.floor(Math.random() * candidates.length)]
  }

  focusOn(user: RoomUser) {
    this.appProvider.focusOn(user.iso.toPoint(), 1.35)
  }

  updateUsersZIndex() {
    this.users.forEach(roomUser => {
      if (!roomUser.container) return
      roomUser.container.zIndex = this.calcZIndex(roomUser.iso, PRIORITY.USER)
    })
  }

  tick(delta: number) {
    this.updateUsersZIndex()

    this.tickAccumulator += delta
    if (this.tickAccumulator < 15) return
    this.tickAccumulator = 0

    const now = Date.now()
    for (const { brain, ctx } of this.npcs.values()) {
      brain.onTick?.(now, ctx)
    }
  }
}
