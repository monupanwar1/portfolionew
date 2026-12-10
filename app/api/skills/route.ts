import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, parseBody, skillGroupSchema } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  try {
    const items = await prisma.skillGroup.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(items);
  } catch {
    return apiError('Failed to fetch skills', 500);
  }
}

export async function POST(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const parsed = await parseBody(req, skillGroupSchema);
  if (parsed.error) return parsed.error;

  try {
    const created = await prisma.skillGroup.create({ data: parsed.data });
    revalidatePath('/');
    return NextResponse.json(created, { status: 201 });
  } catch {
    return apiError('Failed to create skill group', 500);
  }
}
