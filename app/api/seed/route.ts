import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { apiError } from '@/lib/api-helpers';
import { seedPortfolioDefaults } from '@/lib/portfolio-data';

export async function POST() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    await seedPortfolioDefaults();
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Seed error:', err);
    return apiError('Failed to seed default portfolio data', 500);
  }
}
