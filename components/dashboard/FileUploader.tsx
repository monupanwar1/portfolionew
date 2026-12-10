'use client';

import { useRef, useState } from 'react';
import { upload as uploadToBlob } from '@vercel/blob/client';
import toast from 'react-hot-toast';
import { Upload, Loader2, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type FileUploaderProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'projects' | 'resume';
  accept: string;
  placeholder?: string;
};

const VERCEL_SERVERLESS_LIMIT = 4 * 1024 * 1024; // ~4MB

export default function FileUploader({
  label,
  value,
  onChange,
  folder,
  accept,
  placeholder,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(null);

    try {
      // 1. Prefer direct browser-to-Vercel-Blob upload (supports 10MB - 500MB+ videos)
      const statusRes = await fetch('/api/blob/upload');
      const statusData = (await statusRes.json().catch(() => ({}))) as {
        configured?: boolean;
      };

      if (statusData.configured) {
        const blob = await uploadToBlob(`${folder}/${file.name}`, file, {
          access: 'public',
          handleUploadUrl: '/api/blob/upload',
          multipart: file.size > 5 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => {
            setProgress(Math.round(percentage));
          },
        });
        onChange(blob.url);
        toast.success('Uploaded to cloud storage');
        return;
      }

      // 2. Fallback to PostgreSQL upload when BLOB_READ_WRITE_TOKEN is not set
      if (file.size > VERCEL_SERVERLESS_LIMIT) {
        toast.error(
          'File is over 4MB. Enable Vercel Blob Storage (BLOB_READ_WRITE_TOKEN) in Vercel for 10MB–500MB+ video uploads.',
          { duration: 6000 },
        );
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      let data: { url?: string; error?: string } = {};
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await res.json();
      }

      if (!res.ok || !data.url) {
        toast.error(data.error || `Upload failed (${res.status})`);
        return;
      }

      onChange(data.url);
      toast.success('File uploaded');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className='space-y-1.5'>
      <label className='block text-xs font-medium text-white/75'>{label}</label>
      <div className='flex gap-2'>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'Paste URL or upload file...'}
          className='border-white/15 bg-[#080807] text-sm text-white placeholder:text-white/35'
        />
        <input
          ref={inputRef}
          type='file'
          accept={accept}
          onChange={handleFileChange}
          className='hidden'
        />
        <Button
          type='button'
          variant='outline'
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className='shrink-0 border-white/15 bg-white/5 text-white hover:bg-white/10'
        >
          {uploading ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Upload className='h-4 w-4' />
          )}
          <span className='ml-1.5 hidden sm:inline'>
            {uploading
              ? progress !== null
                ? `${progress}%`
                : 'Uploading'
              : 'Upload'}
          </span>
        </Button>
        {value && (
          <a
            href={value}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white/70 hover:text-lime-400'
            title='Open file'
          >
            <ExternalLink className='h-4 w-4' />
          </a>
        )}
      </div>
    </div>
  );
}
