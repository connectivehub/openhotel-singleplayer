<template>
  <div class="oh-navigator">
    <p class="oh-navigator-intro">
      Every room is defined in <code>src/world/rooms.ts</code>. Add a heightmap there and it shows up here.
    </p>

    <ul class="oh-navigator-list">
      <li
        v-for="room in rooms"
        :key="room.id"
        :class="['oh-navigator-item', { 'oh-navigator-item--current': room.id === currentRoomId }]"
      >
        <div class="oh-navigator-item-main">
          <div class="oh-navigator-item-head">
            <strong>{{ room.name }}</strong>
            <span v-if="room.id === currentRoomId" class="oh-navigator-badge">You are here</span>
          </div>
          <p>{{ room.description }}</p>
          <small>{{ room.npcs.length }} NPC{{ room.npcs.length === 1 ? '' : 's' }}</small>
        </div>
        <px-btn
          color="info"
          :disabled="room.id === currentRoomId"
          @click="$emit('enter', room.id)"
        >
          {{ room.id === currentRoomId ? 'Inside' : 'Go' }}
        </px-btn>
      </li>
    </ul>
  </div>
</template>
<script>
import { world } from '../../game/world/world'

export default {
  name: 'OhNavigator',
  computed: {
    rooms() {
      return world.rooms
    },
    currentRoomId() {
      return world.currentRoomId
    },
  },
}
</script>
<style lang="stylus">
.oh-navigator {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 10px;
  box-sizing: border-box;
  background: #f2efe6;
  overflow: hidden;

  &-intro {
    margin: 0 0 10px;
    font-size: 11px;
    color: #6c675c;
    font-family: 'Ubuntu', Arial, sans-serif;

    code {
      font-size: 10px;
      color: #3f6f8a;
    }
  }

  &-list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    flex: 1;
  }

  &-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    background: #FFF;
    border: 1px solid #d8d2c3;
    border-radius: 6px;
    margin-bottom: 8px;

    &--current {
      border-color: #8fbf62;
      background: #f7fbef;
    }

    &-main {
      flex: 1;
      min-width: 0;
    }

    &-head {
      display: flex;
      align-items: center;
      gap: 8px;

      strong {
        font-family: 'Ubuntu', Arial, sans-serif;
        font-size: 14px;
        color: #2c2a26;
      }
    }

    p {
      margin: 3px 0 2px;
      font-size: 12px;
      color: #57534b;
      font-family: 'Ubuntu', Arial, sans-serif;
    }

    small {
      font-size: 10px;
      color: #8b857a;
    }

    .px-btn:disabled {
      opacity: 0.45;
      cursor: default;
    }
  }

  &-badge {
    font-size: 9px;
    font-weight: bold;
    color: #45662b;
    background: #dcedc5;
    border-radius: 8px;
    padding: 1px 6px;
    text-transform: uppercase;
  }
}
</style>
