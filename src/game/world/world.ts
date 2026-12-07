import Vue from 'vue'
import { rooms, getRoom, RoomDefinition } from '../../world/rooms'
import { PlayerProfile, loadProfile, saveProfile } from './profile'

export interface ChatMessage {
  id: number
  roomId: string
  author: string
  text: string
  kind: 'player' | 'npc' | 'system'
  at: number
}

interface WorldState {
  profile: PlayerProfile
  currentRoomId: string
  messages: ChatMessage[]
  ready: boolean
}

/**
 * Tiny reactive store shared by the canvas game and the Vue UI.
 * The UI never talks to the engine directly; it goes through here and the
 * game page forwards intents to the active room.
 */
export const world = new Vue({
  data(): WorldState {
    return {
      profile: loadProfile(),
      currentRoomId: rooms[0].id,
      messages: [],
      ready: false,
    }
  },
  computed: {
    rooms(): RoomDefinition[] {
      return rooms
    },
    currentRoom(): RoomDefinition {
      return getRoom(this.currentRoomId)
    },
    roomMessages(): ChatMessage[] {
      return this.messages.filter(message => message.roomId === this.currentRoomId)
    },
  },
  methods: {
    setReady(value: boolean) {
      this.ready = value
    },
    setProfile(profile: Partial<PlayerProfile>) {
      this.profile = { ...this.profile, ...profile }
      saveProfile(this.profile)
    },
    enterRoom(id: string) {
      const room = rooms.find(item => item.id === id)
      if (!room) return
      if (this.currentRoomId === id) return
      this.currentRoomId = id
      this.$emit('enter-room', id)
    },
    pushMessage(message: Omit<ChatMessage, 'id'>) {
      this.messages.push({ ...message, id: this.messages.length + 1 })
      if (this.messages.length > 200) this.messages.splice(0, this.messages.length - 200)
    },
    clearMessages() {
      this.messages = []
    },
  },
})
