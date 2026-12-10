export const GUEST_PROFILE_ID = '00000000-0000-4000-8000-000000000001'

let activeProfileId = GUEST_PROFILE_ID

export const getActiveProfileId = () => activeProfileId

export const setActiveProfileId = (profileId: string | null) => {
  activeProfileId = profileId ?? GUEST_PROFILE_ID
}
