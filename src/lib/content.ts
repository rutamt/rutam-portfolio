// The only getCollection() call site.
import { getCollection } from 'astro:content';
import { sortByDateDesc, visible } from './projects';

export async function getProjects() {
  return sortByDateDesc(visible(await getCollection('projects'), import.meta.env.PROD));
}
