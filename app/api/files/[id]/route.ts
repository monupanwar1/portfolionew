import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const file = await prisma.uploadedFile.findUnique({
      where: { id },
    });

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const bytes = new Uint8Array(file.data);
    const total = bytes.byteLength;
    const rangeHeader = req.headers.get('range');

    const baseHeaders: Record<string, string> = {
      'Content-Type': file.mimeType,
      'Content-Disposition': `inline; filename="${file.fileName}"`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    };

    if (rangeHeader) {
      const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;

        if (start >= total || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: {
              ...baseHeaders,
              'Content-Range': `bytes */${total}`,
            },
          });
        }

        const chunk = bytes.subarray(start, end + 1);
        return new NextResponse(chunk, {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Length': String(chunk.byteLength),
            'Content-Range': `bytes ${start}-${end}/${total}`,
          },
        });
      }
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        ...baseHeaders,
        'Content-Length': String(total),
      },
    });
  } catch (err) {
    console.error('File serve error:', err);
    return NextResponse.json({ error: 'Failed to load file' }, { status: 500 });
  }
}
