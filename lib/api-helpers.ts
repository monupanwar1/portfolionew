import { NextResponse } from 'next/server';
import { z } from 'zod';

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function parseBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
): Promise<{ data: z.infer<T>; error?: never } | { data?: never; error: NextResponse }> {
  try {
    const raw = await req.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return {
        error: apiError(parsed.error.issues[0]?.message || 'Validation failed', 400),
      };
    }
    return { data: parsed.data };
  } catch {
    return { error: apiError('Invalid JSON payload', 400) };
  }
}

export const projectSchema = z.object({
  projectName: z.string().min(1, 'Project name is required'),
  projectTitle: z.string().min(1, 'Project subtitle/title is required'),
  bgImage: z.string().min(1, 'Background image is required'),
  projectVideo: z.string().default(''),
  exploreLink: z.string().min(1, 'Explore link is required'),
  category: z.string().default('Full-Stack'),
  featured: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const skillGroupSchema = z.object({
  title: z.string().min(1, 'Category title is required'),
  items: z.array(z.string().min(1)).min(1, 'Add at least one skill'),
  order: z.number().int().default(0),
});

export const experienceSchema = z.object({
  role: z.string().min(1, 'Role is required'),
  company: z.string().min(1, 'Company is required'),
  period: z.string().min(1, 'Period is required'),
  type: z.string().default('Full-time'),
  highlights: z.array(z.string().min(1)).default([]),
  order: z.number().int().default(0),
});

export const serviceSchema = z.object({
  number: z.string().min(1, 'Number label is required'),
  title: z.string().min(1, 'Service title is required'),
  description: z.string().min(1, 'Description is required'),
  stack: z
    .array(
      z.object({
        number: z.string().min(1),
        stacks: z.string().min(1),
      }),
    )
    .default([]),
  order: z.number().int().default(0),
});

export const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  role: z.string().min(1, 'Role is required'),
  tagline: z.string().default(''),
  location: z.string().default('INDIA · WORLDWIDE'),
  availabilityText: z.string().default('OPEN TO OPPORTUNITIES'),
  bio1: z.string().default(''),
  bio2: z.string().default(''),
  resumeUrl: z.string().default(''),
  githubUrl: z.string().default(''),
  linkedinUrl: z.string().default(''),
  twitterUrl: z.string().default(''),
  email: z.string().default(''),
});

export const contactUpdateSchema = z.object({
  status: z.enum(['NEW', 'READ', 'REPLIED', 'ARCHIVED']).optional(),
  notes: z.string().nullable().optional(),
});
