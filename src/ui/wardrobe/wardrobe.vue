<template>
  <div class="oh-wardrobe">
    <px-tab-list>
      <px-tab-list-item v-model="tab" target="face" @click.native="type = 'hd'">Face</px-tab-list-item>
      <px-tab-list-item v-model="tab" target="head" @click.native="type = 'hr'">Head</px-tab-list-item>
      <px-tab-list-item v-model="tab" target="torso" @click.native="type = 'ch'">Torso</px-tab-list-item>
      <px-tab-list-item v-model="tab" target="lower" @click.native="type = 'lg'">Legs</px-tab-list-item>
    </px-tab-list>

    <div class="oh-wardrobe-body">
      <px-tab-container class="oh-wardrobe-tabs">
        <px-tab-view v-model="tab" class="oh-wardrobe-tab" name="face">
          <div class="oh-wardrobe-parts">
            <wd-button name="male" :active="gender === 'M'" @click="gender = 'M'">Boy</wd-button>
            <wd-button name="female" :active="gender === 'F'" @click="gender = 'F'">Girl</wd-button>
          </div>
          <oh-picker v-model="figure" type="hd" :gender="gender" />
        </px-tab-view>

        <px-tab-view v-model="tab" class="oh-wardrobe-tab" name="head">
          <div class="oh-wardrobe-parts">
            <wd-button
              v-for="v in buttons.head"
              :key="v"
              :name="v"
              :active="type === v"
              @click="type = v"
            />
          </div>
          <oh-picker v-model="figure" :type="type" :gender="gender" />
        </px-tab-view>

        <px-tab-view v-model="tab" class="oh-wardrobe-tab" name="torso">
          <div class="oh-wardrobe-parts">
            <wd-button
              v-for="v in buttons.torso"
              :key="v"
              :name="v"
              :active="type === v"
              @click="type = v"
            />
          </div>
          <oh-picker v-model="figure" :type="type" :gender="gender" />
        </px-tab-view>

        <px-tab-view v-model="tab" class="oh-wardrobe-tab" name="lower">
          <div class="oh-wardrobe-parts">
            <wd-button
              v-for="v in buttons.lower"
              :key="v"
              :name="v"
              :active="type === v"
              @click="type = v"
            />
          </div>
          <oh-picker v-model="figure" :type="type" :gender="gender" />
        </px-tab-view>
      </px-tab-container>
    </div>

    <div class="oh-wardrobe-footer">
      <input
        v-model="name"
        class="oh-wardrobe-name"
        maxlength="24"
        placeholder="Display name"
      />
      <code class="oh-wardrobe-figure">{{ encodedFigure }}</code>
      <px-btn color="success" @click="save">{{ saved ? 'Saved' : 'Save look' }}</px-btn>
    </div>
  </div>
</template>

<script>
import WdButton from './part-button'
import OhPicker from './picker.vue'
import { HumanFigure } from '../../game/imager/avatar/util/figure'
import { world } from '../../game/world/world'

export default {
  name: 'OhWardrobe',
  components: {
    OhPicker,
    WdButton,
  },
  data() {
    return {
      tab: 'torso',
      type: 'ch',
      gender: 'M',
      name: world.profile.name,
      figure: HumanFigure.decode(world.profile.figure),
      saved: false,
      buttons: {
        head: ['hr', 'ha', 'he', 'ea', 'fa'],
        torso: ['ch', 'cc', 'cp', 'ca'],
        lower: ['lg', 'sh', 'wa'],
      },
    }
  },
  computed: {
    encodedFigure() {
      return HumanFigure.encode(this.figure)
    },
  },
  methods: {
    save() {
      world.setProfile({
        name: this.name.trim() || 'You',
        figure: this.encodedFigure,
      })
      this.saved = true
      setTimeout(() => (this.saved = false), 1600)
    },
  },
}
</script>

<style lang="stylus">
.oh-wardrobe {
  display: flex;
  flex-flow: column;
  width: 100%;
  height: 100%;
  background: #f2efe6;
  overflow: hidden;

  .px-tab-list {
    flex: 0 auto;
  }

  &-body {
    flex: 1;
    display: flex;
    min-height: 0;
    padding: 8px;
  }

  &-tabs {
    width: 100%;
    height: 100%;
    background: none;
  }

  &-tab {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  &-parts {
    flex: 0 auto;
    display: flex;
    align-items: center;
    margin-bottom: 6px;
  }

  .oh-part-picker {
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
  }

  &-footer {
    flex: 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-top: 1px solid #d8d2c3;
    background: #e8e3d6;
  }

  &-name {
    width: 150px;
    padding: 6px 8px;
    border: 1px solid #c4bda9;
    border-radius: 4px;
    font-family: 'Ubuntu', Arial, sans-serif;
    font-size: 12px;
  }

  &-figure {
    flex: 1;
    font-size: 10px;
    color: #7b756a;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
