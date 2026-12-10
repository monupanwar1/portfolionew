import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, experienceSchema, parseBody } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  try {
    const items = await prisma.experience.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(items);
  } catch {
    return apiError('Failed to fetch experiences', 500);
  }
}

export async function POST(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const parsed = await parseBody(req, experienceSchema);
  if (parsed.error) return parsed.error;

  try {
    const created = await prisma.experience.create({ data: parsed.data });
    revalidatePath('/');
    return NextResponse.json(created, { status: 201 });
  } catch {
    return apiError('Failed to create experience', 500);
  }
}
