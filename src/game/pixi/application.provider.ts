import Tween from '@tweenjs/tween.js'
import { Provider } from 'injets'
import { Application, ApplicationOptions } from '../../engine/Application'
import { Viewport } from 'pixi-viewport'
import * as Culling from 'pixi-cull'

@Provider()
export class ApplicationProvider {
  public app: Application
  public camera: Viewport
  public culling = new Culling.Simple()

  /** Timestamp of the last pan/pinch, used to ignore the tap that ends a gesture. */
  private lastGestureAt = 0
  private resizeFrame: number | null = null

  createApp(options: ApplicationOptions) {
    this.app = new Application(options)

    // Camera. The threshold is raised from the default 5px because a fingertip
    // drags a few pixels while tapping; below it, pans and taps stay distinct.
    this.camera = this.app.camera = new Viewport({
      divWheel: this.app.view,
      disableOnContextMenu: true,
      threshold: 12,
    })
      .drag({ wheelScroll: 0 })
      .wheel({ reverse: false, smooth: 10 })
      .clampZoom({ maxScale: 2, minScale: 0.5 })
      .pinch()

    this.camera.resize(this.app.screen.width, this.app.screen.height)

    // A tap that ends a pan or pinch must not also walk the avatar.
    const markGesture = () => (this.lastGestureAt = Date.now())
    this.camera.on('drag-start', markGesture)
    this.camera.on('drag-end', markGesture)
    this.camera.on('pinch-start', markGesture)
    this.camera.on('pinch-end', markGesture)
    this.camera.on('zoomed', markGesture)

    this.trackViewport()
    //   .bounce({
    //     // @ts-ignore
    //     bounceBox: {
    //       x: bounds.left - bounds.width / 1.5,
    //       y: bounds.top - bounds.height / 4.5,
    //       width: bounds.width * 1.5,
    //       height: bounds.height / 1.5,
    //     },
    //   })

    this.app.ticker.add(() => {
      // Update tween
      Tween.update(this.app.ticker.lastTime)

      // Cull whenever the viewport moves
      if (this.camera.dirty) {
        this.culling.cull(this.cullingBox)
        this.camera.dirty = false
      }
    })

    // Add camera do stage
    this.app.stage.addChild(this.camera)
  }

  /** True while a pan or pinch has just finished. */
  get tapBlocked() {
    return Date.now() - this.lastGestureAt < 300
  }

  /**
   * Keep the canvas and camera the size of the visual viewport. Phones fire
   * `resize` for the URL bar, rotation and the on-screen keyboard, all of
   * which used to leave the canvas and camera out of sync.
   */
  private trackViewport() {
    const schedule = () => {
      if (this.resizeFrame !== null) return
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = null
        this.resize()
      })
    }

    window.addEventListener('resize', schedule, { passive: true })
    window.addEventListener('orientationchange', () => setTimeout(schedule, 150))

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', schedule, { passive: true })
    }
  }

  resize() {
    if (!this.app) return

    this.app.resize()

    if (this.camera) {
      this.camera.resize(this.app.screen.width, this.app.screen.height)
      this.camera.dirty = true
    }
  }

  /** Center the camera on a world point, used when entering a room. */
  focusOn(point: { x: number; y: number }, zoom = 1.3) {
    if (!this.camera) return
    this.camera.setZoom(zoom)
    this.camera.moveCenter(point.x, point.y)
    this.camera.dirty = true
  }

  private get cullingBox() {
    const cameraRect = this.camera.getVisibleBounds()
    const BOUND_MARGIN = 0

    // Adiciona uma margem para o culling
    cameraRect.x -= BOUND_MARGIN
    cameraRect.y -= BOUND_MARGIN
    cameraRect.width += BOUND_MARGIN * 2
    cameraRect.height += BOUND_MARGIN * 2
    return cameraRect
  }
}
