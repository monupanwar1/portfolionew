'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save, FileText, ExternalLink } from 'lucide-react';
import { ProfileItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import FileUploader from './FileUploader';

type ProfileResumeManagerProps = {
  profile: ProfileItem;
  onChange: (profile: ProfileItem) => void;
};

export default function ProfileResumeManager({
  profile,
  onChange,
}: ProfileResumeManagerProps) {
  const [form, setForm] = useState<ProfileItem>(profile);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save profile');
        return;
      }
      onChange(data);
      toast.success('Profile & resume saved');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>
            Profile, Socials &amp; Resume
          </h2>
          <p className='text-sm text-white/55'>
            Update your hero details, About Me bio, social links, and upload
            your latest resume PDF.
          </p>
        </div>
        <Button
          type='submit'
          disabled={saving}
          className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
        >
          <Save className='mr-1.5 h-4 w-4' />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Resume Section */}
      <div className='rounded-2xl border border-lime-400/25 bg-[#11110f] p-6'>
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2.5'>
            <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400'>
              <FileText className='h-4 w-4' />
            </div>
            <div>
              <h3 className='font-bold'>Resume / CV</h3>
              <p className='text-xs text-white/50'>
                Linked directly to the &ldquo;Download Resume&rdquo; button in
                your navbar.
              </p>
            </div>
          </div>
          {form.resumeUrl && (
            <a
              href={form.resumeUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-1.5 rounded-lg border border-lime-400/30 bg-lime-400/10 px-3 py-1.5 text-xs font-semibold text-lime-300 hover:bg-lime-400/20'
            >
              Preview Resume <ExternalLink className='h-3.5 w-3.5' />
            </a>
          )}
        </div>

        <FileUploader
          label='Resume PDF URL or Upload'
          value={form.resumeUrl}
          onChange={(url) => setForm({ ...form, resumeUrl: url })}
          folder='resume'
          accept='.pdf,application/pdf'
          placeholder='/uploads/resume/your-resume.pdf or Google Drive link'
        />
      </div>

      {/* Identity & Hero */}
      <div className='space-y-4 rounded-2xl border border-white/10 bg-[#11110f] p-6'>
        <h3 className='font-bold'>Hero &amp; Identity</h3>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Display Name *
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Role / Headline Subtitle *
            </label>
            <Input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Location Label
            </label>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Availability Badge
            </label>
            <Input
              value={form.availabilityText}
              onChange={(e) =>
                setForm({ ...form, availabilityText: e.target.value })
              }
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
        </div>

        <div className='space-y-1.5'>
          <label className='block text-xs font-medium text-white/75'>
            Hero Tagline
          </label>
          <Textarea
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            rows={2}
            className='border-white/15 bg-[#080807] text-white'
          />
        </div>
      </div>

      {/* About Bio */}
      <div className='space-y-4 rounded-2xl border border-white/10 bg-[#11110f] p-6'>
        <h3 className='font-bold'>About Me Bio</h3>
        <div className='space-y-1.5'>
          <label className='block text-xs font-medium text-white/75'>
            Paragraph 1
          </label>
          <Textarea
            value={form.bio1}
            onChange={(e) => setForm({ ...form, bio1: e.target.value })}
            rows={3}
            className='border-white/15 bg-[#080807] text-white'
          />
        </div>
        <div className='space-y-1.5'>
          <label className='block text-xs font-medium text-white/75'>
            Paragraph 2
          </label>
          <Textarea
            value={form.bio2}
            onChange={(e) => setForm({ ...form, bio2: e.target.value })}
            rows={3}
            className='border-white/15 bg-[#080807] text-white'
          />
        </div>
      </div>

      {/* Social Links */}
      <div className='space-y-4 rounded-2xl border border-white/10 bg-[#11110f] p-6'>
        <h3 className='font-bold'>Social Links &amp; Contact Email</h3>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              GitHub URL
            </label>
            <Input
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder='https://github.com/...'
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              LinkedIn URL
            </label>
            <Input
              value={form.linkedinUrl}
              onChange={(e) =>
                setForm({ ...form, linkedinUrl: e.target.value })
              }
              placeholder='https://linkedin.com/in/...'
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              X / Twitter / Instagram URL
            </label>
            <Input
              value={form.twitterUrl}
              onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
              placeholder='https://x.com/...'
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Contact Email
            </label>
            <Input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder='you@example.com'
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>
        </div>
      </div>
    </form>
  );
}
