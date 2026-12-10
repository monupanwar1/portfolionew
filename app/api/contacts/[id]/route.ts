import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError, contactUpdateSchema, parseBody } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  const { id } = await context.params;
  const parsed = await parseBody(req, contactUpdateSchema);
  if (parsed.error) return parsed.error;

  try {
    const updated = await prisma.contact.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json(updated);
  } catch {
    return apiError('Failed to update contact', 500);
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
    await prisma.contact.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return apiError('Failed to delete contact', 500);
  }
}
