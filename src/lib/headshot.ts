// The home page shows a headshot only once a photo is in public/ (headshot.jpg, .jpeg, .png or .webp).
// An optional headshot-light.* is shown instead while the light theme is on.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const publicDir = () => join(process.cwd(), 'public');

function find(base: string, dir: string): string | undefined {
  return EXTENSIONS.map((ext) => `${base}.${ext}`).find((name) => existsSync(join(dir, name)));
}

/** the file name of the headshot in `dir`, or undefined when there isn't one yet */
export function findHeadshot(dir = publicDir()): string | undefined {
  return find('headshot', dir);
}

/** the file name of the light-theme headshot in `dir`, if there is one */
export function findLightHeadshot(dir = publicDir()): string | undefined {
  return find('headshot-light', dir);
}
