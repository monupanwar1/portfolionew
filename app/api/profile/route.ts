import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, parseBody, profileSchema } from '@/lib/api-helpers';
import prisma from '@/lib/db';
import { DEFAULT_PROFILE } from '@/lib/defaults';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  try {
    const profile = await prisma.profile.findUnique({ where: { id: 'default' } });
    return NextResponse.json(profile ?? DEFAULT_PROFILE);
  } catch {
    return apiError('Failed to fetch profile', 500);
  }
}

export async function PUT(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const parsed = await parseBody(req, profileSchema);
  if (parsed.error) return parsed.error;

  try {
    const updated = await prisma.profile.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...parsed.data },
      update: parsed.data,
    });
    revalidatePath('/');
    return NextResponse.json(updated);
  } catch {
    return apiError('Failed to save profile', 500);
  }
}
