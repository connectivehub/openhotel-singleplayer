export interface PlayerProfile {
  name: string
  figure: string
  motto: string
}

const STORAGE_KEY = 'openhotel.singleplayer.profile'

export const defaultProfile: PlayerProfile = {
  name: 'You',
  figure: 'hd-180-1.hr-110-61.ch-210-66.lg-280-110.sh-305-62',
  motto: 'Singleplayer since today.',
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultProfile }
    const parsed = JSON.parse(raw)
    return {
      ...defaultProfile,
      ...parsed,
      figure: parsed.figure || defaultProfile.figure,
    }
  } catch (e) {
    return { ...defaultProfile }
  }
}

export function saveProfile(profile: PlayerProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
  } catch (e) {
    // Storage can be unavailable (private mode); the session still works.
  }
}
