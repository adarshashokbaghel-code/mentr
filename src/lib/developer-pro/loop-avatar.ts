const LOOP_AVATAR_COUNT = 20;

function hashUserId(userId: string) {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i += 1) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Stable fallback portrait when a solver has no uploaded photo. */
export function loopAvatarSrc(userId: string, imageUrl?: string | null) {
  const photo = imageUrl?.trim();
  if (photo) return photo;
  const index = (hashUserId(userId || "loop") % LOOP_AVATAR_COUNT) + 1;
  return `/loop/avatars/${String(index).padStart(2, "0")}.svg`;
}
