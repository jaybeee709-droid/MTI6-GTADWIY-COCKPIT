/* STAR avatar loader — portrait/expression data URIs live in
 * src/star-avatar-images.ts (generated) behind a dynamic
 * import so they ship as a lazy chunk, not in the entry and
 * not as binary public assets (binary cannot ride the push
 * route; the /star/*.webp URLs 404ed). useStarAvatar returns
 * null until loaded / on failure; callers render an honest
 * placeholder, never a broken image. */
import { useEffect, useState } from 'react';

export interface StarAvatarImages {
  portrait: string;
  expressions: { talking: string; thinking: string; smile: string };
}

let cache: StarAvatarImages | null = null;
let pending: Promise<StarAvatarImages | null> | null = null;

export function loadStarAvatar(): Promise<StarAvatarImages | null> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = import('./star-avatar-images')
      .then((m) => {
        cache = { portrait: m.STAR_PORTRAIT, expressions: m.STAR_EXPRESSIONS };
        return cache;
      })
      .catch(() => { pending = null; return null; });
  }
  return pending;
}

export function useStarAvatar(): StarAvatarImages | null {
  const [images, setImages] = useState<StarAvatarImages | null>(cache);
  useEffect(() => {
    if (images) return;
    let live = true;
    void loadStarAvatar().then((loaded) => { if (live && loaded) setImages(loaded); });
    return () => { live = false; };
  }, [images]);
  return images;
}
