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
      runSummary: z.array(z.object({ label: z.string().max(16), value: z.string().max(90) })).max(4).optional(),
      status: z.enum(['live', 'hardware', 'simulation', 'wip']),
      statusLabel: z.string().optional(),
      fileName: z.string().optional(),
      githubUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      liveLabel: z.string().optional(),
      featured: z.boolean().default(false),
      rank: z.number().int().positive().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
