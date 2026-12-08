<template>
  <div v-if="messages.length" ref="log" class="oh-chat-log">
    <div
      v-for="message in messages"
      :key="message.id"
      :class="['oh-chat-log-line', `oh-chat-log-line--${message.kind}`]"
    >
      <span v-if="message.kind !== 'system'" class="oh-chat-log-author">{{ message.author }}:</span>
      <span class="oh-chat-log-text">{{ message.text }}</span>
    </div>
  </div>
</template>
<script>
import { world } from '../../../game/world/world'

export default {
  name: 'OhChatLog',
  computed: {
    messages() {
      return world.roomMessages.slice(-8)
    },
  },
  watch: {
    messages() {
      this.$nextTick(this.scrollToBottom)
    },
  },
  mounted() {
    this.scrollToBottom()
  },
  methods: {
    scrollToBottom() {
      const log = this.$refs.log
      if (!log) return
      log.scrollTop = log.scrollHeight
    },
  },
}
</script>
<style lang="stylus">
.oh-chat-log {
  position: fixed;
  left: calc(10px + env(safe-area-inset-left, 0px));
  bottom: calc(112px + env(safe-area-inset-bottom, 0px) + var(--oh-keyboard-inset, 0px));
  width: 340px;
  max-height: 168px;
  overflow-y: auto;
  touch-action: manipulation;
  background: rgba(#141413, 0.55);
  border: 1px solid rgba(#FFF, 0.11);
  border-radius: 6px;
  padding: 6px 8px;
  z-index: 19;
  font-family: 'Ubuntu', Arial, sans-serif;
  font-size: 12px;
  line-height: 16px;
  color: rgba(#FFF, 0.92);
  backdrop-filter: blur(2px);

  &-line {
    margin-bottom: 2px;
    word-wrap: break-word;

    &--system {
      color: rgba(#FFF, 0.45);
      font-style: italic;
    }

    &--player .oh-chat-log-author {
      color: #b6f09c;
    }

    &--npc .oh-chat-log-author {
      color: #8ad4ff;
    }
  }

  &-author {
    font-weight: bold;
    margin-right: 4px;
  }
}

@media (max-width: 640px) {
  .oh-chat-log {
    left: 8px;
    width: calc(100vw - 16px);
    max-height: 26vh;
    font-size: 13px;
    line-height: 17px;
  }
}
</style>
