// pixel-ui (the Open Hotel UI library) uses the legacy `event.path` API when
// handling blur/pointer events. Modern browsers only ship `composedPath()`,
// so alias it before any UI code runs.
if (!('path' in Event.prototype)) {
  Object.defineProperty(Event.prototype, 'path', {
    get() {
      return this.composedPath()
    },
  })
}

import 'pixi.js-legacy'
import { installViewportTracking } from './ui/lib/viewport'
import './ui'
import * as PIXI from 'pixi.js'

installViewportTracking()

PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST

;(window as any).PIXI = PIXI
