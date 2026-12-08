<template>
  <form class="oh-chat-bar" @submit.prevent="submit">
    <input
      ref="input"
      v-model="text"
      class="oh-chat-bar-input"
      type="text"
      maxlength="120"
      placeholder="Click here or press Enter to chat"
      autocomplete="off"
      autocapitalize="sentences"
      enterkeyhint="send"
      @focus="focused = true"
      @blur="focused = false"
    />
    <button class="oh-chat-bar-send" type="submit">Talk</button>
  </form>
</template>
<script>
import { world } from '../../../game/world/world'

export default {
  name: 'OhChatBar',
  data() {
    return {
      text: '',
      focused: false,
    }
  },
  methods: {
    submit() {
      const message = this.text.trim()
      if (!message) return
      world.$emit('chat', message)
      this.text = ''
      this.$refs.input.focus()
    },
    onKeydown(event) {
      if (event.key !== 'Enter') return
      const active = document.activeElement
      const isTyping = active && /^(input|textarea)$/i.test(active.tagName)
      if (isTyping) return
      event.preventDefault()
      this.$refs.input.focus()
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKeydown)
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKeydown)
  },
}
</script>
<style lang="stylus">
// `--oh-keyboard-inset` is the height the on-screen keyboard covers and is
// published by ui/lib/viewport; lifting the bar by it keeps the input visible
// while typing on a phone.
.oh-chat-bar {
  position: fixed;
  left: 50%;
  bottom: calc(58px + env(safe-area-inset-bottom, 0px) + var(--oh-keyboard-inset, 0px));
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  width: 640px;
  max-width: calc(100vw - 32px);
  background: rgba(#1b1b1a, 0.88);
  border: 1px solid #000;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px #4b4a47;
  padding: 5px;
  z-index: 20;
  touch-action: manipulation;

  &-input {
    flex: 1;
    min-width: 0;
    background: transparent;
    border: none;
    outline: none;
    color: #FFF;
    font-family: 'Ubuntu', Arial, sans-serif;
    font-size: 13px;
    padding: 6px 8px;

    &::placeholder {
      color: rgba(#FFF, 0.4);
    }
  }

  &-send {
    flex: 0 auto;
    background: #72893f;
    border: 1px solid #000;
    border-radius: 5px;
    box-shadow: inset 0 0 0 1px #9cbe59;
    color: #FFF;
    font-family: 'Ubuntu', Arial, sans-serif;
    font-size: 12px;
    font-weight: bold;
    padding: 5px 12px;
    cursor: pointer;

    &:hover {
      background: #99b168;
    }
  }
}

@media (max-width: 640px) {
  .oh-chat-bar {
    width: calc(100vw - 16px);
    max-width: calc(100vw - 16px);
    padding: 4px;

    &-input {
      // Anything smaller makes iOS zoom the page when the field is focused.
      font-size: 16px;
      padding: 8px;

      &::placeholder {
        font-size: 13px;
      }
    }

    &-send {
      min-width: 60px;
      min-height: 40px;
      font-size: 13px;
    }
  }
}
</style>
