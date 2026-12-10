'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Star,
  Video,
  Image as ImageIcon,
} from 'lucide-react';
import { ProjectItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FileUploader from './FileUploader';

type ProjectsManagerProps = {
  projects: ProjectItem[];
  onChange: (projects: ProjectItem[]) => void;
};

type ProjectFormState = {
  projectName: string;
  projectTitle: string;
  bgImage: string;
  projectVideo: string;
  exploreLink: string;
  category: string;
  featured: boolean;
  order: number;
};

const EMPTY_FORM: ProjectFormState = {
  projectName: '',
  projectTitle: '',
  bgImage: '/bg1.jpg',
  projectVideo: '',
  exploreLink: '',
  category: 'Full-Stack',
  featured: true,
  order: 0,
};

export default function ProjectsManager({
  projects,
  onChange,
}: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: projects.length });
    setShowForm(true);
  }

  function openEdit(project: ProjectItem) {
    setEditingId(project.id);
    setForm({
      projectName: project.projectName,
      projectTitle: project.projectTitle,
      bgImage: project.bgImage,
      projectVideo: project.projectVideo,
      exploreLink: project.exploreLink,
      category: project.category,
      featured: project.featured,
      order: project.order,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(editingId) && !editingId?.startsWith('default-');
      const url = isEdit ? `/api/projects/${editingId}` : '/api/projects';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save project');
        return;
      }

      if (isEdit) {
        onChange(projects.map((p) => (p.id === editingId ? data : p)));
        toast.success('Project updated');
      } else {
        const filtered = projects.filter((p) => p.id !== editingId);
        onChange([...filtered, data].sort((a, b) => a.order - b.order));
        toast.success('Project added');
      }
      setShowForm(false);
      setEditingId(null);
    } catch {
      toast.error('Failed to save project');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (id.startsWith('default-')) {
      toast.error('Seed data to PostgreSQL first to manage individual items');
      return;
    }
    if (!confirm('Delete this project?')) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete');
        return;
      }
      onChange(projects.filter((p) => p.id !== id));
      toast.success('Project deleted');
    } catch {
      toast.error('Failed to delete project');
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Projects</h2>
          <p className='text-sm text-white/55'>
            Upload project previews, demo videos, and live links.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
        >
          <Plus className='mr-1.5 h-4 w-4' />
          Add Project
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className='space-y-4 rounded-2xl border border-lime-400/30 bg-[#11110f] p-6'
        >
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-semibold'>
              {editingId ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type='button'
              onClick={() => setShowForm(false)}
              className='rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Project Name *
              </label>
              <Input
                value={form.projectName}
                onChange={(e) =>
                  setForm({ ...form, projectName: e.target.value })
                }
                placeholder='e.g. Dinex'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>

            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Subtitle / Role *
              </label>
              <Input
                value={form.projectTitle}
                onChange={(e) =>
                  setForm({ ...form, projectTitle: e.target.value })
                }
                placeholder='e.g. Food Ordering Platform'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>

            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Live / Explore URL *
              </label>
              <Input
                value={form.exploreLink}
                onChange={(e) =>
                  setForm({ ...form, exploreLink: e.target.value })
                }
                placeholder='https://...'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <label className='block text-xs font-medium text-white/75'>
                  Category
                </label>
                <Input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder='Full-Stack'
                  className='border-white/15 bg-[#080807] text-white'
                />
              </div>
              <div className='space-y-1.5'>
                <label className='block text-xs font-medium text-white/75'>
                  Display Order
                </label>
                <Input
                  type='number'
                  value={form.order}
                  onChange={(e) =>
                    setForm({ ...form, order: Number(e.target.value) || 0 })
                  }
                  className='border-white/15 bg-[#080807] text-white'
                />
              </div>
            </div>

            <FileUploader
              label='Background Image *'
              value={form.bgImage}
              onChange={(url) => setForm({ ...form, bgImage: url })}
              folder='projects'
              accept='image/*'
              placeholder='/bg1.jpg or upload image'
            />

            <FileUploader
              label='Demo Video (MP4 / WebM)'
              value={form.projectVideo}
              onChange={(url) => setForm({ ...form, projectVideo: url })}
              folder='projects'
              accept='video/*'
              placeholder='/video1.mp4 or upload video'
            />
          </div>

          <div className='flex flex-wrap items-center justify-between gap-4 pt-2'>
            <label className='flex cursor-pointer items-center gap-2 text-sm text-white/80'>
              <input
                type='checkbox'
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className='h-4 w-4 rounded accent-lime-400'
              />
              Featured on homepage
            </label>

            <div className='flex gap-2'>
              <Button
                type='button'
                variant='ghost'
                onClick={() => setShowForm(false)}
                className='text-white/70 hover:text-white'
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={saving}
                className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Project'}
              </Button>
            </div>
          </div>
        </form>
      )}

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        {projects.map((project, idx) => (
          <div
            key={project.id}
            className='flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11110f] p-5 transition-colors hover:border-lime-400/30'
          >
            <div>
              <div className='mb-3 flex items-start justify-between gap-3'>
                <div className='flex items-center gap-2.5'>
                  <span className='font-mono text-xs font-bold text-lime-400'>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className='text-lg font-bold'>{project.projectName}</h3>
                  {project.featured && (
                    <Star className='h-3.5 w-3.5 fill-lime-400 text-lime-400' />
                  )}
                </div>
                <span className='rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white/70'>
                  {project.category}
                </span>
              </div>

              <p className='mb-4 text-sm text-white/60'>
                {project.projectTitle}
              </p>

              <div className='mb-4 flex flex-wrap gap-3 text-xs text-white/50'>
                <span className='inline-flex items-center gap-1'>
                  <ImageIcon className='h-3.5 w-3.5 text-lime-400/80' />
                  {project.bgImage || 'No image'}
                </span>
                <span className='inline-flex items-center gap-1'>
                  <Video className='h-3.5 w-3.5 text-lime-400/80' />
                  {project.projectVideo || 'No video'}
                </span>
              </div>
            </div>

            <div className='flex items-center justify-between border-t border-white/10 pt-3'>
              <a
                href={project.exploreLink}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-1 text-xs font-medium text-lime-400 hover:underline'
              >
                Visit Site <ExternalLink className='h-3 w-3' />
              </a>
              <div className='flex items-center gap-1.5'>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => openEdit(project)}
                  className='h-8 px-2.5 text-white/70 hover:bg-white/5 hover:text-white'
                >
                  <Pencil className='h-3.5 w-3.5' />
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => handleDelete(project.id)}
                  className='h-8 px-2.5 text-red-400/80 hover:bg-red-500/10 hover:text-red-300'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
