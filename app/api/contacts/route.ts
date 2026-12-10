import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError } from '@/lib/api-helpers';
import prisma from '@/lib/db';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(contacts);
  } catch {
    return apiError('Failed to fetch contacts', 500);
  }
}
