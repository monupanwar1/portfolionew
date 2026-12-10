import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, parseBody, serviceSchema } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  try {
    const items = await prisma.service.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(items);
  } catch {
    return apiError('Failed to fetch services', 500);
  }
}

export async function POST(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const parsed = await parseBody(req, serviceSchema);
  if (parsed.error) return parsed.error;

  try {
    const created = await prisma.service.create({
      data: {
        ...parsed.data,
        stack: parsed.data.stack,
      },
    });
    revalidatePath('/');
    return NextResponse.json(created, { status: 201 });
  } catch {
    return apiError('Failed to create service', 500);
  }
}
