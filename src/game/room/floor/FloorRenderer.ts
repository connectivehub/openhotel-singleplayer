import { IsoPoint, IsoPointObject } from "../../../engine/lib/IsoPoint"
import { createFloorTestFunction } from "../../../engine/lib/util/FloorUtils"
import { Matrix } from "../../../engine/lib/util/Matrix"
import { StairDirection } from "../../imager/room.imager"
import { PRIORITY } from "../room.constants"
import { RoomEngine } from "../Room.engine"
import { Floor } from "./Floor"
import { FloorSelection } from "./FloorSelection"
import ladders from "./ladders"

const {
  TOP_LEFT,
  TOP,
  TOP_RIGHT,
  LEFT,
  CENTER,
  RIGHT,
  BOTTOM_LEFT,
  BOTTOM,
  BOTTOM_RIGHT
} = Matrix.NEIGHBORS

const neighborsItems = [TOP_LEFT, TOP, TOP_RIGHT, LEFT, CENTER, RIGHT, BOTTOM_LEFT, BOTTOM, BOTTOM_RIGHT]
const NEIGHBOR_BOUNDS = 3

export class FloorRenderer {
  public tiles: Matrix<Floor | null>

  constructor (private roomEngine: RoomEngine) {}

  private getStairType(blocks: Matrix<number>) {
    const hasLadder = createFloorTestFunction(blocks)
    const l = ladders.find(l => hasLadder(l.test))
    const stairType = l && (l.value as StairDirection)
    const offset = l && l.offset

    return {
      stairType,
      offset: Object.assign({ x: 0, y: 0, z: 0 }, {}, offset) as IsoPointObject,
    }
  }

  renderFloor() {
    this.tiles = this.roomEngine.heightmap.map((z, x, y) => {
      if (z <= 0) return null

      const neighbors = Matrix.from(
        this.roomEngine.heightmap.neighborsOf(x, y, neighborsItems),
        NEIGHBOR_BOUNDS,
        NEIGHBOR_BOUNDS
      )
      const { stairType, offset } = this.getStairType(neighbors)

      const isStair = stairType === undefined
      const texture = isStair
        ? this.roomEngine.roomImager.generateFloorTileTexture()
        : this.roomEngine.roomImager.generateStairTexture(stairType)
      const zPos = isStair ? (z - 1) * 32 + 8 : z * 32
      const position = new IsoPoint(x * 32, y * 32, zPos)

      position.add(offset)

      const tile = new Floor(texture, position)
      const { wallRenderer }= this.roomEngine
      const isDoor = x === wallRenderer.door?.x && y === wallRenderer.door?.y
      const inBound = wallRenderer.walls.get(x + 1, y) || wallRenderer.walls.get(x, y + 1)
      const priority = isDoor && inBound ? PRIORITY.FLOOR_DOOR : PRIORITY.FLOOR

      tile.zIndex = (isDoor ? wallRenderer.walls.get(x + 1, y)?.zIndex : null) ?? this.roomEngine.calcZIndex(position, priority)

      this.roomEngine.container.addChild(tile)

      tile.addListener('pointertap', () => {
        // A tap that ended a camera pan or pinch is not a walk order.
        if (this.roomEngine.appProvider.tapBlocked) return

        // Click/tap-to-walk is resolved against the heightmap, not the sprite.
        this.roomEngine.walkCurrentUserTo(x, y)
      })

      // Hover highlight using the existing open-hotel selection texture.
      const selectionTexture = this.roomEngine.roomImager.generateFloorSelectionTexture()
      const selection = new FloorSelection(selectionTexture)
      selection.position.copyFrom(tile.position)
      selection.zIndex = tile.zIndex + 1
      // Hide via alpha (not `visible`): the pixi-cull library toggles
      // `visible` for off-screen children, which would otherwise re-show
      // every selection sprite on the next cull pass ("reverse painting").
      selection.alpha = 0
      selection.interactive = false
      this.roomEngine.container.addChild(selection)

      tile.on('pointerover', () => {
        selection.alpha = 1
      })
      tile.on('pointerout', () => {
        selection.alpha = 0
      })

      return tile
    })
  }
}
