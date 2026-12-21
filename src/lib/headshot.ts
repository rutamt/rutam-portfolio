// The home page shows a headshot only once a photo is in public/ (headshot.jpg, .jpeg, .png or .webp).
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const NAMES = ['headshot.jpg', 'headshot.jpeg', 'headshot.png', 'headshot.webp'];

/** the file name of the headshot in `dir`, or undefined when there isn't one yet */
export function findHeadshot(dir = join(process.cwd(), 'public')): string | undefined {
  return NAMES.find((name) => existsSync(join(dir, name)));
}
