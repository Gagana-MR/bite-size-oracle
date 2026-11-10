export type Profile = { name: string; goal: number };

const KEY = "nv_profile";
export const DEFAULT_PROFILE: Profile = { name: "friend", goal: 2000 };

/** Reads the on-device profile; the app has no sign-in, so this is display data only. */
export function getProfile(): Profile {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null") as Partial<Profile> | null;
    return {
      name: typeof saved?.name === "string" && saved.name.trim() ? saved.name : DEFAULT_PROFILE.name,
      goal: typeof saved?.goal === "number" && saved.goal > 0 ? saved.goal : DEFAULT_PROFILE.goal,
    };
  } catch { return DEFAULT_PROFILE; }
}

export function saveProfile(profile: Profile) {
  localStorage.setItem(KEY, JSON.stringify(profile));
}
