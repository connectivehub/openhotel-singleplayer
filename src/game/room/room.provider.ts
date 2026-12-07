import { Provider, Inject, CURRENT_MODULE, ModuleRef } from 'injets'
import { Viewport, BounceOptions } from 'pixi-viewport'
import { ApplicationProvider } from '../pixi/application.provider'
import { GameModule } from '../game.module'
import { RoomEngine } from './Room.engine'
import { RoomModel } from './types/room.model'
import { Container } from 'pixi.js-legacy'
import { RoomModule } from './room.module'
import { RoomDefinition } from '../../world/rooms'
import { IUserModel } from '../users/types'

@Provider()
export class RoomProvider {
  constructor(
    @Inject(CURRENT_MODULE)
    private readonly gameModule: ModuleRef<RoomModule>,
    private readonly appProvider: ApplicationProvider,
  ) {}

  private currentRoomContainer: Container

  private removeCurrentRoom () {
    if (!this.currentRoomContainer) {
      return
    }
    this.appProvider.camera.removeChild(this.currentRoomContainer)
  }

  async create (roomModel: RoomModel) {
    this.removeCurrentRoom()
    const roomEngine = this.gameModule.get<RoomEngine>(RoomEngine)
    await roomEngine.init(roomModel)
    this.mountRoom(roomEngine)
    return roomEngine
  }

  /** Loads a room definition and drops the local player into it. */
  async createFromRoom (room: RoomDefinition, player: IUserModel) {
    this.removeCurrentRoom()
    const roomEngine = this.gameModule.get<RoomEngine>(RoomEngine)
    await roomEngine.enterRoom(room, player)
    this.mountRoom(roomEngine)
    return roomEngine
  }

  private mountRoom (roomEngine: RoomEngine) {
    this.currentRoomContainer = roomEngine.container
    this.appProvider.camera.addChild(roomEngine.container)
    this.appProvider.culling.addList(roomEngine.container.children)
  }

  dispose() {}
}
