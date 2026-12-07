import { Container, Graphics, Text, TextStyle, Ticker } from 'pixi.js'
import Tween from '@tweenjs/tween.js'
import { AvatarImager } from '../../imager/avatar/human-imager'
import { HumanFigure } from '../../imager/avatar/util/figure'
import { HumanActions } from '../../imager/avatar/util/action'
import { AvatarStructure } from '../../imager/avatar/AvatarStructure'
import { HumanPart } from '../../imager/avatar/AvatarChunk'
import { AnimationManager } from '../../imager/avatar/animation/AnimationManager'
import { IAnimationFrameOffset } from '../../imager/avatar/animation/IAnimation'
import { IUserModel } from '../../users/types'
import { IsoPoint } from '../../../engine/lib/IsoPoint'
import { PathTile, directionFromDelta } from '../walk/Pathfinder'
import { RoomEngine } from '../Room.engine'

const TILE_SIZE = 32
const STEP_DURATION = 480
const BUBBLE_HEIGHT = 118

export class RoomUser {
  /** Positioned wrapper: the avatar figure and the chat bubble live inside. */
  public readonly container = new Container()
  public readonly figureLayer = new Container()
  public readonly bubbleLayer = new Container()
  public readonly iso = new IsoPoint()

  public model: IUserModel
  public destroyed = false
  public isWalking = false

  private structure: AvatarStructure | null = null
  private animationManager = new AnimationManager()
  private animationHandler: (() => void) | null = null
  private bubble: Container | null = null
  private bubbleTimer: ReturnType<typeof setTimeout> | null = null
  private action = 'std'
  private renderId = 0
  private moveId = 0

  static ticker = new Ticker()

  constructor(model: IUserModel, private readonly room: RoomEngine) {
    this.model = model

    this.container.sortableChildren = true
    this.figureLayer.sortableChildren = true
    this.bubbleLayer.zIndex = 10000
    this.container.addChild(this.figureLayer, this.bubbleLayer)

    this.placeAtTile(model.x, model.y, model.z)
  }

  get avatarImager(): AvatarImager {
    return this.room.avatarImager
  }

  private tileToIso(x: number, y: number, z: number) {
    return new IsoPoint(x * TILE_SIZE, y * TILE_SIZE, (z - 1) * TILE_SIZE + 8)
  }

  placeAtTile(x: number, y: number, z: number) {
    this.model.x = x
    this.model.y = y
    this.model.z = z
    const iso = this.tileToIso(x, y, z)
    this.iso.set(iso.x, iso.y, iso.z)
    this.iso.toPoint().copyTo(this.container.position)
  }

  async initSprite() {
    await this.renderFigure()
    return this.container
  }

  /**
   * Builds (or rebuilds) the avatar for the current look/action/direction.
   * Every direction and animation is a separate set of textures, so changing
   * either means re-running the imager. Loads are cached, so this is cheap.
   */
  private async renderFigure() {
    const renderId = ++this.renderId
    const { name, look, direction, head_direction, is_ghost } = this.model

    const { container, structure } = await this.avatarImager.createFigure({
      figure: HumanFigure.decode(look),
      actions: HumanActions.decode(this.action),
      direction,
      head_direction,
      is_ghost,
    })

    if (renderId !== this.renderId || this.destroyed) {
      this.stopAnimationLoop()
      return
    }

    container.name = `avatar: ${name}`

    this.figureLayer.removeChildren()
    this.figureLayer.addChild(container)
    this.structure = structure

    this.startAnimationLoop()
  }

  private startAnimationLoop() {
    this.stopAnimationLoop()
    this.animationManager = new AnimationManager()
    this.animationManager.animations = []

    const { actionTypeToAnimationName } = this.avatarImager

    for (const action of this.structure.actions) {
      const animationName = actionTypeToAnimationName[action.state]
      const animation = this.avatarImager.animations[animationName]
      if (!animation) continue
      this.animationManager.add(animation)
    }

    this.animationManager.buildFrames()

    this.animationHandler = () => this.tickAnimation()
    RoomUser.ticker.add(this.animationHandler)
  }

  private stopAnimationLoop() {
    if (this.animationHandler) {
      RoomUser.ticker.remove(this.animationHandler)
      this.animationHandler = null
    }
  }

  private tickAnimation() {
    if (!this.structure || this.destroyed) return

    const frame = this.animationManager.nextFrame()
    if (!frame) return

    for (const [setType, partOptions] of Object.entries(frame.bodyparts)) {
      const humanParts: HumanPart[] = this.structure.groups[setType]
      if (!humanParts) continue

      humanParts.forEach(humanPart => {
        humanPart.assetpartdefinition = partOptions.assetpartdefinition ?? humanPart.assetpartdefinition
        humanPart.frame = partOptions.frame ?? humanPart.frame
        humanPart.dx = Number(partOptions.dx ?? humanPart.dx)
        humanPart.dy = Number(partOptions.dy ?? humanPart.dy)
      })
    }

    const offsets: IAnimationFrameOffset = frame.offsets[this.model.direction] || {}

    for (const [activePartset, offset] of Object.entries(offsets)) {
      const setTypes: string[] = this.avatarImager.partsets.activePartSets[activePartset]
      setTypes.forEach(setType => {
        const humanParts: HumanPart[] = this.structure.groups[setType]
        if (!Array.isArray(humanParts)) return
        humanParts.forEach(humanPart => {
          humanPart.dx = Number(offset.dx)
          humanPart.dy = Number(offset.dy)
        })
      })
    }

    for (const [setType, humanParts] of Object.entries(this.structure.groups)) {
      const partContainer = this.structure.partTypeToContainer[setType]
      if (!Array.isArray(humanParts) || !partContainer) continue

      humanParts.forEach((humanPart, index) => {
        const sprite = partContainer.children[index] as any
        if (!sprite) return
        this.structure.updateSprite(sprite, humanPart)
      })
    }
  }

  async setAction(action: string) {
    if (this.action === action) return
    this.action = action
    await this.renderFigure()
  }

  async setLook(look: string) {
    this.model.look = look
    await this.renderFigure()
  }

  async setDirection(direction: number) {
    if (this.model.direction === direction) return
    this.model.direction = direction
    this.model.head_direction = direction
    await this.renderFigure()
  }

  /** One-shot action (wave, dance...) returning to idle afterwards. */
  async emote(action: string, duration = 2000) {
    const moveId = this.moveId
    await this.setAction(action)
    setTimeout(() => {
      if (this.destroyed || this.isWalking || moveId !== this.moveId) return
      this.setAction('std')
    }, duration)
  }

  walkPath(path: PathTile[]) {
    if (!path.length) return
    const moveId = ++this.moveId
    this.isWalking = true

    this.runWalk(path, moveId).finally(() => {
      if (moveId !== this.moveId) return
      this.isWalking = false
      this.setAction('std')
    })
  }

  private async runWalk(path: PathTile[], moveId: number) {
    await this.setAction('mv')

    for (const tile of path) {
      if (moveId !== this.moveId || this.destroyed) return

      const direction = directionFromDelta(tile.x - this.model.x, tile.y - this.model.y)
      this.model.direction = direction
      this.model.head_direction = direction
      this.model.x = tile.x
      this.model.y = tile.y
      this.model.z = tile.z

      await this.renderFigure()
      if (moveId !== this.moveId || this.destroyed) return

      await this.tweenTo(tile)
    }
  }

  private tweenTo(tile: PathTile) {
    return new Promise<void>(resolve => {
      const target = this.tileToIso(tile.x, tile.y, tile.z)
      const from = { x: this.iso.x, y: this.iso.y, z: this.iso.z }

      new Tween.Tween(from)
        .to({ x: target.x, y: target.y, z: target.z }, STEP_DURATION)
        .easing(Tween.Easing.Linear.None)
        .onUpdate(({ x, y, z }) => {
          this.iso.set(x, y, z)
          this.iso.toPoint().copyTo(this.container.position)
        })
        .onComplete(() => resolve())
        .start()
    })
  }

  stopMoving() {
    this.moveId++
    this.isWalking = false
    this.setAction('std')
  }

  say(text: string, duration = 6500) {
    this.removeBubble()

    const label = new Text(
      text,
      new TextStyle({
        fontFamily: 'Ubuntu, Arial, sans-serif',
        fontSize: 12,
        fontWeight: 'bold',
        fill: 0x1c1c1c,
        wordWrap: true,
        wordWrapWidth: 160,
        align: 'center',
      }),
    )

    const padding = 7
    const background = new Graphics()
    background
      .beginFill(0xffffff, 0.96)
      .lineStyle(1, 0x000000, 0.55)
      .drawRoundedRect(0, 0, label.width + padding * 2, label.height + padding * 2, 6)
      .endFill()

    label.position.set(padding, padding)

    const bubble = new Container()
    bubble.addChild(background, label)
    bubble.position.set(-(label.width + padding * 2) / 2, -BUBBLE_HEIGHT)

    this.bubbleLayer.addChild(bubble)
    this.bubble = bubble

    this.bubbleTimer = setTimeout(() => this.removeBubble(), duration)
  }

  private removeBubble() {
    if (this.bubbleTimer) {
      clearTimeout(this.bubbleTimer)
      this.bubbleTimer = null
    }
    if (this.bubble) {
      this.bubbleLayer.removeChild(this.bubble)
      this.bubble.destroy({ children: true })
      this.bubble = null
    }
  }

  destroy() {
    this.destroyed = true
    this.moveId++
    this.stopAnimationLoop()
    this.removeBubble()
    this.container.destroy({ children: true })
  }
}

RoomUser.ticker.maxFPS = 12
RoomUser.ticker.start()
