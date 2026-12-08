# Open Hotel — Singleplayer

A singleplayer Open Hotel: the isometric Habbo-style client from the
[open-hotel](https://github.com/open-hotel) organisation, running the real
client engine and real game assets, with no emulator or network connection.

Everything you see is reused from those repositories:

| Repository | What this project takes from it |
| --- | --- |
| [open-hotel-client](https://github.com/open-hotel/open-hotel-client) | The whole renderer: isometric room, walls, floors, stairs, avatar imager, animations, wardrobe pickers, toolbar art |
| [pixel-ui](https://github.com/open-hotel/pixel-ui) | The Vue UI library (`@open-hotel/pixel`): windows, tabs, buttons, scroll views, theme |
| [open-hotel-resources](https://github.com/open-hotel/open-hotel-resources) | `figuredata`, `figuremap`, avatar part sets, animations, and all 1,200+ avatar part atlases (served locally from `public/resources/gamedata`) |
| [orion-emulator](https://github.com/open-hotel/orion-emulator) / [vancouver-cms](https://github.com/open-hotel/vancouver-cms) | Not used at runtime. This is deliberately emulator-free: player state is local and single-player. They remain the reference for a future multiplayer mode. |

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production bundle in dist/
```

Node 18+ and npm. The avatar/game data is already in the repo, so there is no
external CDN and no asset download step.

## Controls

- **Click a floor tile** — walk there (A* pathfinding over the heightmap).
- **Enter** — focus the chat bar. Type and press Enter to talk. NPCs reply if they have a brain for it.
- **Toolbar map icon** — navigator (room list).
- **Toolbar hard hat icon / your name chip** — wardrobe. Look and name are saved to `localStorage`.
- **Drag / scroll** — pan and zoom the camera.
- **On a phone** — tap a tile to walk, drag to pan, pinch to zoom, and the chat bar lifts itself above the on-screen keyboard. The canvas follows the viewport and renders at the device pixel ratio; windows are pinned to the screen width.

## What was added on top of the client

The upstream client only rendered one hardcoded avatar in a hardcoded room and
had no networking at all. This repository adds the singleplayer layer:

```
src/world/rooms.ts               room definitions (heightmap, door, spawn, NPCs, dialogue)
src/game/room/walk/Pathfinder.ts A* walking over the heightmap (+ direction table)
src/game/room/users/RoomUser.ts  walking, direction changes, chat bubbles, emotes
src/game/room/Room.engine.ts     room lifecycle, NPC spawning, camera framing, chat events
src/game/npc/NpcBrain.ts         the NPC brain interface
src/game/npc/brains/             preprogrammed brains (greeter, wanderer)
src/game/world/world.ts          reactive store shared by the canvas and the UI
src/game/world/profile.ts        player name/look/motto persistence
src/ui/components/chat/          chat bar and chat log
src/ui/browser/browser.vue       navigator window
src/ui/wardrobe/wardrobe.vue     wardrobe window (reusing the upstream pickers)
```

Small, surgical fixes were needed to run the upstream engine locally:

- the resource loader assumed an absolute CDN URL; the base is now resolved
  against the current origin and the spritesheet image URL is joined correctly;
- `pixi-viewport` is pinned to 4.x so the project does not pull a second,
  incompatible PixiJS copy;
- a shim for the removed `event.path` API that pixel-ui's window component uses;
- `RoomUser` was rewritten for tile coordinates, walking, direction-aware
  re-rendering and chat bubbles.

Not implemented: furniture rendering (`putFurni` is still the upstream no-op;
`furnidata.json`/`hof_furni` exist in the resource repo if you want to add it),
effects, sounds beyond the upstream manager, and persistence beyond the profile.

## Making rooms and NPCs

Rooms are data. Add one to `src/world/rooms.ts`:

```ts
{
  id: 'my-room',
  name: 'My Room',
  description: 'Something to say in the navigator.',
  heightmap: `
    00000000
    01111110
    01111110
    01111110
    00000000
  `,                        // 0 = void, 1..9 = floor height
  door: { x: 1, y: 2 },
  spawn: { x: 1, y: 2 },
  npcs: [ /* ... */ ],
}
```

An NPC is also data:

```ts
{
  id: 'npc-guide',
  name: 'Guide',
  look: 'hd-180-1.hr-110-61.ch-210-66.lg-280-110.sh-305-62',
  x: 4, y: 2,
  brain: 'greeter',          // see src/game/npc/brains/index.ts
  dialog: {
    greeting: ['Hello!'],
    answers: [{ match: ['help'], replies: ['Click the floor to walk.'] }],
    unknown: ['I did not catch that.'],
  },
}
```

## Adding an LLM-driven NPC

`NpcBrain` is the only seam an NPC needs. A brain receives the player's chat
and can answer through `ctx.say`, move the avatar, or emote:

```ts
import type { NpcBrain, NpcContext } from '../NpcBrain'

export class LlmBrain implements NpcBrain {
  readonly id = 'llm'

  async onPlayerMessage(text: string, ctx: NpcContext) {
    const reply = await fetch('/api/npc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ npc: ctx.definition.id, room: ctx.roomId, text }),
    }).then(r => r.json())

    ctx.say(reply.text)
  }
}
```

Register it in `src/game/npc/brains/index.ts` and use `brain: 'llm'` in a room
definition. Keep the API key on a small server route, never in the client.
The brains are plain classes, so scripted games (fetch quests, trivia bots,
greeters that unlock doors) use the same interface as an LLM one.

## Later: an Android app

The renderer is HTML5 canvas and the UI is Vue, so the natural path is a
WebView/Capacitor wrapper of the same build (or a React-Native-WebView shell)
with touch already handled by `pixi-viewport`'s pinch/drag. Nothing in this
codebase depends on desktop-only APIs except pointer events, which the
client already treats as touch-friendly.

## Licensing

The source code in the open-hotel repositories is MIT (see `LICENSE`). The
Habbo graphics and avatar data come from `open-hotel-resources` and remain
© Sulake; this project relies on the licence/permission held by its owner for
that material. Do not redistribute the assets without the same permission.
