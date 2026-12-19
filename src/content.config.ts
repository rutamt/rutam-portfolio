import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string(),
      date: z.coerce.date(),
      summary: z.string().max(200),
      highlight: z.string().max(40),
      tags: z.array(z.string()).min(1),
      role: z.string(),
      status: z.enum(['live', 'hardware', 'simulation', 'wip']),
      statusLabel: z.string().optional(),
      fileName: z.string().optional(),
      githubUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      featured: z.boolean().default(false),
      coverImage: z.string().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .refine((d) => !d.coverImage || !!d.coverAlt, {
      message: 'coverAlt is required when coverImage is set',
      path: ['coverAlt'],
    }),
});

export const collections = { projects };
