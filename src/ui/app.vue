<template>
  <div id="app">
    <px-window-manager>
      <transition name="fade">
        <keep-alive include="GameView">
          <router-view @splash-ready="loaded = true" />
        </keep-alive>
      </transition>

      <template v-if="loaded">
        <oh-toolbar
          :player-name="profile.name"
          :player-motto="profile.motto"
          @toggle-window="toggleWindow($event)"
        />

        <oh-chat-log />
        <oh-chat-bar />

        <px-window
          v-bind.sync="window.navigator"
          title="Navigator"
          :width="420"
          :height="420"
        >
          <oh-navigator @enter="enterRoom" />
        </px-window>

        <px-window
          v-bind.sync="window.wardrobe"
          title="Wardrobe"
          :width="760"
          :height="520"
        >
          <oh-wardrobe />
        </px-window>
      </template>
    </px-window-manager>
  </div>
</template>
<script>
import OhNavigator from './browser/browser.vue'
import OhWardrobe from './wardrobe/wardrobe.vue'
import { world } from '../game/world/world'

export default {
  components: {
    OhNavigator,
    OhWardrobe,
  },
  data() {
    return {
      loaded: false,
      window: {
        navigator: {
          title: 'Navigator',
          visible: false,
          width: 420,
          height: 420,
          x: 48,
          y: 48,
        },
        wardrobe: {
          title: 'Wardrobe',
          visible: false,
          width: 760,
          height: 520,
          x: 64,
          y: 40,
        },
      },
    }
  },
  computed: {
    profile() {
      return world.profile
    },
  },
  methods: {
    toggleWindow(name) {
      const target = this.window[name]
      if (!target) return

      Object.keys(this.window).forEach(key => {
        if (key !== name) this.window[key].visible = false
      })

      target.visible = !target.visible
      target.focused = target.visible
    },
    enterRoom(roomId) {
      world.enterRoom(roomId)
      this.window.navigator.visible = false
    },
  },
}
</script>
<style lang="stylus">
@import "./global.styl";

#app {
  width: 100%;
  height: 100%;
  background: #000;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.6s;
}
.fade-leave-active {
  position: absolute;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

// pixel-ui sizes windows from their props (760px wardrobe) and positions them
// absolutely, so on a phone they are pinned to the viewport instead.
@media (max-width: 640px) {
  .window {
    left: 8px !important;
    top: 8px !important;
    width: calc(100vw - 16px) !important;
    max-width: calc(100vw - 16px) !important;
    height: calc(100% - 72px) !important;
  }

  .window-resizer {
    display: none;
  }
}
</style>
