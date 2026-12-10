import { NextResponse } from 'next/server';
import {
  createAdminSession,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from '@/lib/auth';

export async function POST(req: Request) {
  try {
    if (!isAdminPasswordConfigured()) {
      return NextResponse.json(
        { error: 'ADMIN_PASSWORD is not configured in .env' },
        { status: 500 },
      );
    }

    const body = await req.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    await createAdminSession();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
