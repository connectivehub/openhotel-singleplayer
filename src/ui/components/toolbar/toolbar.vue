<template>
  <div class="oh-toolbar">
    <div class="oh-toolbar-area">
      <button
        class="oh-toolbar-button btn-navigator"
        title="Navigator"
        @click="$emit('toggle-window', 'navigator')"
      >
        <img src="./toolbar_button_navigator.png" />
      </button>
      <button
        class="oh-toolbar-button btn-wardrobe"
        title="Wardrobe"
        @click="$emit('toggle-window', 'wardrobe')"
      >
        <img src="./toolbar_button_architect.png" />
      </button>

      <div class="oh-toolbar-divider"></div>
      <div class="oh-toolbar-hint">Click the floor to walk &middot; press Enter to chat</div>

      <div class="oh-toolbar-spacer"></div>

      <button class="oh-toolbar-user" @click="$emit('toggle-window', 'wardrobe')">
        <img src="./head.png" alt="" />
        <div class="oh-toolbar-user-info">
          <span class="oh-toolbar-user-name">{{ playerName }}</span>
          <span class="oh-toolbar-user-motto">{{ playerMotto }}</span>
        </div>
      </button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'OhToolbar',
  props: {
    playerName: {
      type: String,
      default: 'You',
    },
    playerMotto: {
      type: String,
      default: '',
    },
  },
}
</script>
<style lang="stylus">
.oh-toolbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #2e2e2c;
  padding-top: 1px;
  z-index: 10;

  &-area {
    border-top: 2px solid #53524f;
    border-bottom: 1px solid #53524f;
    height: 49px;
    display: flex;
    align-items: center;
    padding: 3px 15px calc(4px + env(safe-area-inset-bottom, 0px)) 27px;
    padding-left: calc(27px + env(safe-area-inset-left, 0px));
    padding-right: calc(15px + env(safe-area-inset-right, 0px));
  }

  &-button {
    display: block;
    background: none;
    border: none;
    background-repeat: no-repeat;
    background-size: auto;
    background-position: center;
    cursor: pointer;
    margin: 0 16px 0 0;
    outline: none;

    &:hover {
      filter: drop-shadow(1px 2px 0 rgba(0, 0, 0, 0.75));
      transform: translate(0, -2px);
    }
  }

  &-divider {
    width: 1px;
    height: 32px;
    background: #454442;
    margin: 0 14px 0 4px;
    opacity: 0.82;
  }

  &-hint {
    color: rgba(#FFF, 0.35);
    font-size: 12px;
    font-family: 'Ubuntu', Arial, sans-serif;
    letter-spacing: 0.2px;
    user-select: none;
  }

  &-spacer {
    flex: 1;
  }

  &-user {
    display: flex;
    align-items: center;
    touch-action: manipulation;
    background: #72893f;
    border: 1px solid #000;
    border-radius: 6px;
    box-shadow: inset 0 0 0 2px #9cbe59, 0 1px #000;
    padding: 2px 12px 2px 2px;
    min-width: 172px;
    cursor: pointer;
    outline: none;

    &:hover {
      box-shadow: inset 0 0 0 2px #d2f693, 0 1px #000;
      background: #99b168;
    }

    img {
      width: 32px;
      height: 32px;
      image-rendering: pixelated;
      margin: 0 6px 0 0;
    }

    &-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      line-height: 14px;
      overflow: hidden;
    }

    &-name {
      color: #FFF;
      font-size: 12px;
      font-weight: bold;
      font-family: 'Ubuntu', Arial, sans-serif;
      white-space: nowrap;
    }

    &-motto {
      color: rgba(#FFF, 0.65);
      font-size: 10px;
      font-family: 'Ubuntu', Arial, sans-serif;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 150px;
    }
  }
}

@media (max-width: 640px) {
  .oh-toolbar-area {
    height: 49px;
    padding: 3px 8px calc(4px + env(safe-area-inset-bottom, 0px)) calc(10px + env(safe-area-inset-left, 0px));
  }

  .oh-toolbar-button {
    // Comfortable touch target instead of the desktop icon-sized hit box.
    min-width: 44px;
    min-height: 40px;
    margin: 0 6px 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .oh-toolbar-divider,
  .oh-toolbar-hint {
    display: none;
  }

  .oh-toolbar-user {
    min-width: 0;
    padding: 2px 8px 2px 2px;

    &-name {
      max-width: 26vw;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &-motto {
      max-width: 26vw;
    }
  }
}
</style>
