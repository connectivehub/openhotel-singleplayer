<template>
  <canvas id="game" ref="canvas"></canvas>
</template>
<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { ApplicationProvider } from '../../game/pixi/application.provider'
import { RoomProvider } from '../../game/room/room.provider'
import { Loader } from '../../engine/loader'
import { gameRef } from '../../game'
import { RoomEngine } from '../../game/room/Room.engine'
import { world } from '../../game/world/world'
import { getRoom } from '../../world/rooms'

@Component({ name: 'GameView' })
export default class GameView extends Vue {
  app: ApplicationProvider = gameRef.get(ApplicationProvider)
  roomProvider: RoomProvider = gameRef.get(RoomProvider)
  loader: Loader = gameRef.get(Loader)

  engine: RoomEngine | null = null
  private chatHandler = (text: string) => this.sendChat(text)

  $el: HTMLCanvasElement

  get profileFigure() {
    return world.profile.figure
  }

  get profileName() {
    return world.profile.name
  }

  mounted() {
    if (!this.app.app) {
      this.app.createApp({ view: this.$el })
    }

    this.enterRoom(world.currentRoomId)

    world.$on('chat', this.chatHandler)
    world.$on('enter-room', this.enterRoom)
  }

  beforeDestroy() {
    world.$off('chat', this.chatHandler)
    world.$off('enter-room', this.enterRoom)
  }

  @Watch('profileFigure')
  onFigureChanged(figure: string) {
    this.engine?.updateLook(figure)
  }

  @Watch('profileName')
  onNameChanged(name: string) {
    const user = this.engine?.currentUser
    if (user) user.model.name = name
  }

  async enterRoom(roomId: string) {
    if (!this.app.app) return

    const room = getRoom(roomId)

    this.engine = await this.roomProvider.createFromRoom(room, {
      id: 'player',
      name: world.profile.name,
      motto: world.profile.motto,
      look: world.profile.figure,
      action: 'std',
      direction: 4,
      head_direction: 4,
      x: room.spawn.x,
      y: room.spawn.y,
      z: 1,
    })

    this.engine.events.removeAllListeners('chat')
    this.engine.events.on('chat', (message: { author: string; text: string; kind: any }) => {
      world.pushMessage({
        roomId: world.currentRoomId,
        author: message.author,
        text: message.text,
        kind: message.kind,
        at: Date.now(),
      })
    })

    world.pushMessage({
      roomId: room.id,
      author: 'System',
      text: `You entered ${room.name}.`,
      kind: 'system',
      at: Date.now(),
    })
  }

  sendChat(text: string) {
    const message = text.trim()
    if (!message) return
    this.engine?.playerSay(message)
  }
}
</script>

<style lang="stylus">
#game {
  position: fixed;
  inset: 0;
  background: #000;
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
</style>
