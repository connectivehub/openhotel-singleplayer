import { Matrix } from '../../../engine/lib/util/Matrix'

export interface PathTile {
  x: number
  y: number
  z: number
}

interface Node {
  x: number
  y: number
  z: number
  g: number
  f: number
  parent: Node | null
}

const ORTHOGONAL = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
]

const DIAGONAL = [
  { x: 1, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
]

function key(x: number, y: number) {
  return `${x}:${y}`
}

/**
 * A* over a Habbo heightmap. A tile can be entered when it has floor (z > 0)
 * and the climb is at most one level, which matches how stairs are drawn by
 * the client. Diagonal moves cannot cut through solid corners.
 */
export function findPath(
  heightmap: Matrix<number>,
  from: PathTile,
  to: PathTile,
  isOccupied: (x: number, y: number) => boolean = () => false,
): PathTile[] {
  if (from.x === to.x && from.y === to.y) return []
  if (!heightmap.get(to.x, to.y)) return []

  const open: Node[] = []
  const closed = new Set<string>()
  const best = new Map<string, number>()

  const start: Node = { ...from, g: 0, f: 0, parent: null }
  open.push(start)
  best.set(key(from.x, from.y), 0)

  const walkable = (x: number, y: number, z: number) => {
    const nextZ = heightmap.get(x, y)
    if (!nextZ || nextZ <= 0) return null
    if (nextZ - z > 1) return null
    if (isOccupied(x, y)) return null
    return nextZ
  }

  let guard = 0

  while (open.length && guard++ < 4096) {
    open.sort((a, b) => a.f - b.f)
    const current = open.shift() as Node

    if (current.x === to.x && current.y === to.y) {
      const path: PathTile[] = []
      let node: Node | null = current
      while (node && node.parent) {
        path.unshift({ x: node.x, y: node.y, z: node.z })
        node = node.parent
      }
      return path
    }

    closed.add(key(current.x, current.y))

    const neighbors = [
      ...ORTHOGONAL.map(d => ({ ...d, cost: 1, diagonal: false })),
      ...DIAGONAL.map(d => ({ ...d, cost: 1.4, diagonal: true })),
    ]

    for (const direction of neighbors) {
      const nx = current.x + direction.x
      const ny = current.y + direction.y

      if (closed.has(key(nx, ny))) continue

      if (direction.diagonal) {
        // Do not squeeze between two solid corners.
        const sideA = heightmap.get(current.x + direction.x, current.y)
        const sideB = heightmap.get(current.x, current.y + direction.y)
        if (!sideA && !sideB) continue
      }

      const nz = walkable(nx, ny, current.z)
      if (nz === null) continue

      const g = current.g + direction.cost
      if (g >= (best.get(key(nx, ny)) ?? Infinity)) continue

      best.set(key(nx, ny), g)
      open.push({
        x: nx,
        y: ny,
        z: nz,
        g,
        f: g + Math.abs(nx - to.x) + Math.abs(ny - to.y),
        parent: current,
      })
    }
  }

  return []
}

/** Human/Habbo direction (0 = north, 2 = east, 4 = south, 6 = west). */
export function directionFromDelta(dx: number, dy: number): number {
  const table: Record<string, number> = {
    '0,-1': 0,
    '1,-1': 1,
    '1,0': 2,
    '1,1': 3,
    '0,1': 4,
    '-1,1': 5,
    '-1,0': 6,
    '-1,-1': 7,
  }

  const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0)
  return table[`${sign(dx)},${sign(dy)}`] ?? 0
}
