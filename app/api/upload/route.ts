import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import prisma from '@/lib/db';

const ALLOWED_FOLDERS = new Set(['projects', 'resume']);
const ALLOWED_MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.pdf': 'application/pdf',
};
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export async function POST(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const folderRaw = formData.get('folder');
    const folder =
      typeof folderRaw === 'string' && ALLOWED_FOLDERS.has(folderRaw)
        ? folderRaw
        : 'projects';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File exceeds 25MB limit' },
        { status: 400 },
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const fallbackMime = ALLOWED_MIME_BY_EXT[ext];
    if (!fallbackMime) {
      return NextResponse.json(
        { error: `Unsupported file type: ${ext || 'unknown'}` },
        { status: 400 },
      );
    }

    const baseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48);

    const fileName = `${baseName || 'file'}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    const saved = await prisma.uploadedFile.create({
      data: {
        fileName,
        mimeType: file.type || fallbackMime,
        size: file.size,
        folder,
        data: bytes,
      },
      select: {
        id: true,
        fileName: true,
        size: true,
      },
    });

    return NextResponse.json({
      url: `/api/files/${saved.id}`,
      fileName: saved.fileName,
      size: saved.size,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
