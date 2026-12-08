export interface Tile {
  x: number
  y: number
  z: number
}

interface NpcDialog {
  /** Said once when the room is entered. */
  greeting?: string[]
  /** Keyword -> replies. First matching keyword wins. */
  answers?: Array<{ match: string[]; replies: string[] }>
  /** Fallback lines when nothing matched. */
  unknown?: string[]
  farewell?: string[]
}

export interface NpcDefinition {
  id: string
  name: string
  motto?: string
  look: string
  x: number
  y: number
  direction?: number
  /** Which brain drives this NPC. See src/game/npc/brains. */
  brain: 'greeter' | 'wanderer'
  /** Wander radius in tiles (wanderer brain). */
  wanderRadius?: number
  dialog?: NpcDialog
}

export interface RoomDefinition {
  id: string
  name: string
  description: string
  /** Legacy Habbo heightmap: 0 = void, 1..9 = stacked floor. */
  heightmap: string
  /** Tile where the wall gets a door opening. */
  door: { x: number; y: number }
  /** Where the player is placed on entry. */
  spawn: { x: number; y: number }
  npcs: NpcDefinition[]
  /** Optional furniture placements using existing furniture sheets. */
  furniture?: Array<{ itemId: number; x: number; y: number }>
}

const WELCOME_LOOK = 'hd-180-1.hr-893-45.ch-210-66.lg-280-110.sh-305-62'
const GUIDE_LOOK = 'hd-190-7.hr-100-45.ch-665-92.lg-700-82.sh-730-80'
const CONCIERGE_LOOK = 'hd-205-3.hr-515-34.ch-3030-84.lg-3116-82.sh-305-62'

/**
 * Rooms are plain data. Add one here and it shows up in the navigator, the
 * only other thing you need is the heightmap. NPC brains are defined in
 * src/game/npc/brains and referenced by name.
 */
export const rooms: RoomDefinition[] = [
  {
    id: 'welcome-lounge',
    name: 'Welcome Lounge',
    description: 'Start here. Click the floor to walk around, press Enter to chat.',
    heightmap: `
      0000000000000
      0111111111110
      0111111111110
      0111222211110
      0111222211110
      0111222211110
      0111111111110
      0111111111110
      0111111111110
      0111111111110
      0000000000000
    `,
    door: { x: 1, y: 5 },
    spawn: { x: 1, y: 5 },
    furniture: [{ itemId: 2, x: 8, y: 8 }],
    npcs: [
      {
        id: 'npc-bob',
        name: 'Bouncer Bob',
        motto: 'Standing here since 2001.',
        look: WELCOME_LOOK,
        x: 5,
        y: 3,
        direction: 4,
        brain: 'greeter',
        dialog: {
          greeting: [
            'Welcome to the Open Hotel! It is all yours now.',
            'No queue, no credits, no other players. Just us.',
          ],
          answers: [
            {
              match: ['hi', 'hello', 'hey', 'oi', 'olá', 'hola'],
              replies: [
                'Hey! Click a floor tile and I will watch you walk.',
                'Hello there. Nice look you picked.',
              ],
            },
            {
              match: ['how', 'help', 'what do i do', 'controls'],
              replies: [
                'Click any tile to walk. Click the navigator to change rooms.',
                'Use the toolbar: the map opens the navigator, the hard hat opens the wardrobe.',
              ],
            },
            {
              match: ['wardrobe', 'look', 'clothes', 'outfit', 'dress'],
              replies: [
                'The hard hat button opens the wardrobe. Your look is saved on this device.',
              ],
            },
            {
              match: ['room', 'navigator', 'map'],
              replies: [
                'Three rooms so far. The terrace has the best view.',
              ],
            },
            {
              match: ['who', 'name', 'you'],
              replies: [
                'I am Bob. I am preprogrammed, but you can swap my brain for anything.',
              ],
            },
            {
              match: ['dance', 'emote'],
              replies: ['Finally, a good idea.'],
            },
            {
              match: ['bye', 'goodbye', 'cya'],
              replies: ['Come back any time.'],
            },
          ],
          unknown: [
            'Hm, that is beyond my programming. Try "help".',
            'I only know the words my brain was given. Ask me about rooms or looks.',
          ],
          farewell: ['Off you go.'],
        },
      },
    ],
  },
  {
    id: 'library',
    name: 'The Library',
    description: 'Quiet stacks, a reading step and a guide who knows the collection.',
    heightmap: `
      000000000000
      011111111110
      011111111110
      011112111110
      011112111110
      011112111110
      011111111110
      011111111110
      011111111110
      000000000000
    `,
    door: { x: 1, y: 7 },
    spawn: { x: 1, y: 7 },
    furniture: [{ itemId: 2, x: 8, y: 2 }],
    npcs: [
      {
        id: 'npc-gina',
        name: 'Guide Gina',
        motto: 'Ask me about the shelves.',
        look: GUIDE_LOOK,
        x: 7,
        y: 5,
        direction: 2,
        brain: 'greeter',
        dialog: {
          greeting: ['Welcome to the library. Please keep the echoes down.'],
          answers: [
            {
              match: ['book', 'read', 'library'],
              replies: [
                'The shelves are empty for now, but the stairs are real. Try walking up.',
              ],
            },
            {
              match: ['stairs', 'step'],
              replies: ['Click the raised step. The avatar climbs automatically.'],
            },
            {
              match: ['hi', 'hello', 'hey'],
              replies: ['Hello. Do you need help finding something?'],
            },
          ],
          unknown: ['Try asking about books or the stairs.'],
        },
      },
      {
        id: 'npc-reader',
        name: 'Mathias',
        motto: 'Reading.',
        look: 'hd-185-12.hr-515-34.ch-215-66.lg-270-82.sh-290-80',
        x: 8,
        y: 2,
        direction: 4,
        brain: 'wanderer',
        wanderRadius: 2,
      },
    ],
  },
  {
    id: 'sunset-terrace',
    name: 'Sunset Terrace',
    description: 'A stepped terrace. A concierge works the top floor.',
    heightmap: `
      00000000000000
      01111111111110
      01111111111110
      01111111111110
      01111111111110
      01111112221110
      01111112221110
      01111111111110
      01111111111110
      00000000000000
    `,
    door: { x: 1, y: 6 },
    spawn: { x: 1, y: 6 },
    furniture: [{ itemId: 2, x: 10, y: 7 }],
    npcs: [
      {
        id: 'npc-concierge',
        name: 'Concierge Cleo',
        motto: 'The view is included.',
        look: CONCIERGE_LOOK,
        x: 8,
        y: 4,
        direction: 5,
        brain: 'greeter',
        dialog: {
          greeting: ['Good evening. The terrace is open all night.'],
          answers: [
            {
              match: ['view', 'sunset', 'terrace'],
              replies: ['Best view in the hotel, and no one to share it with.'],
            },
            {
              match: ['hi', 'hello', 'hey'],
              replies: ['Welcome. Make yourself at home.'],
            },
            {
              match: ['who', 'name'],
              replies: ['Cleo. I greet, I wander, I answer questions.'],
            },
          ],
          unknown: ['I am not sure. Ask me about the view.'],
        },
      },
      {
        id: 'npc-guest',
        name: 'Nova',
        motto: 'Just browsing.',
        look: 'hd-600-1.hr-831-45.ch-665-92.lg-700-82.sh-730-80',
        x: 4,
        y: 3,
        direction: 2,
        brain: 'wanderer',
        wanderRadius: 4,
      },
    ],
  },
]

export function getRoom(id: string): RoomDefinition {
  return rooms.find(room => room.id === id) || rooms[0]
}
