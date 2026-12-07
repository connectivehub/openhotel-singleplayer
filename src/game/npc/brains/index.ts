import type { NpcBrain } from '../NpcBrain'
import { GreeterBrain } from './GreeterBrain'
import { WandererBrain } from './WandererBrain'

export function createBrain(id: string): NpcBrain {
  switch (id) {
    case 'wanderer':
      return new WandererBrain()
    case 'greeter':
    default:
      return new GreeterBrain()
  }
}

export { GreeterBrain, WandererBrain }
