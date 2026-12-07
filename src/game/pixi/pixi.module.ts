import { Module } from 'injets'
import { Loader } from '../../engine/loader'
import { ApplicationProvider } from './application.provider'

/**
 * The loader was written against an absolute CDN base URL. Resolve the
 * configured base against the current origin so relative hosting works too.
 */
const resourcesBase = new URL(
  process.env.RESOURCES_BASE || '/resources/gamedata/',
  window.location.href,
).href

@Module(
  {
    global: true,
    providers: [
      {
        provide: Loader,
        useValue: new Loader({
          concurently: 20,
          baseURL: resourcesBase,
        }),
      },
      ApplicationProvider,
    ],
    exports: [ApplicationProvider, Loader],
  }
)
export class PixiModule {}
