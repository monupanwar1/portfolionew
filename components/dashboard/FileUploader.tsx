'use client';

import { useRef, useState } from 'react';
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

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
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
        if (res.status === 413) {
          toast.error(
            'File is too large for Vercel upload (max ~4.5MB). Compress it or paste an external URL.',
          );
        } else {
          toast.error(data.error || `Upload failed (${res.status})`);
        }
        return;
      }
      onChange(data.url);
      toast.success('File uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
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
            {uploading ? 'Uploading' : 'Upload'}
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
