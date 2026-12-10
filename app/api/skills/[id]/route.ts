import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, parseBody, skillGroupSchema } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const { id } = await context.params;
  const parsed = await parseBody(req, skillGroupSchema.partial());
  if (parsed.error) return parsed.error;

  try {
    const updated = await prisma.skillGroup.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath('/');
    return NextResponse.json(updated);
  } catch {
    return apiError('Failed to update skill group', 500);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const { id } = await context.params;

  try {
    await prisma.skillGroup.delete({ where: { id } });
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch {
    return apiError('Failed to delete skill group', 500);
  }
}
