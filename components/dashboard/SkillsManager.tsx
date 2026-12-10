'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { SkillGroupItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type SkillsManagerProps = {
  skills: SkillGroupItem[];
  onChange: (skills: SkillGroupItem[]) => void;
};

export default function SkillsManager({
  skills,
  onChange,
}: SkillsManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditingId(null);
    setTitle('');
    setItemsText('');
    setOrder(skills.length);
    setShowForm(true);
  }

  function openEdit(skill: SkillGroupItem) {
    setEditingId(skill.id);
    setTitle(skill.title);
    setItemsText(skill.items.join(', '));
    setOrder(skill.order);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const items = itemsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      toast.error('Add at least one skill (comma-separated)');
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingId) && !editingId?.startsWith('default-');
      const url = isEdit ? `/api/skills/${editingId}` : '/api/skills';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, items, order }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save skill group');
        return;
      }

      if (isEdit) {
        onChange(skills.map((s) => (s.id === editingId ? data : s)));
        toast.success('Skill group updated');
      } else {
        const filtered = skills.filter((s) => s.id !== editingId);
        onChange([...filtered, data].sort((a, b) => a.order - b.order));
        toast.success('Skill group added');
      }
      setShowForm(false);
    } catch {
      toast.error('Failed to save skill group');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (id.startsWith('default-')) {
      toast.error('Seed data to PostgreSQL first to delete default items');
      return;
    }
    if (!confirm('Delete this skill group?')) return;
    try {
      const res = await fetch(`/api/skills/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete');
        return;
      }
      onChange(skills.filter((s) => s.id !== id));
      toast.success('Skill group deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Skills Toolkit</h2>
          <p className='text-sm text-white/55'>
            Organize your technical skills by category.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
        >
          <Plus className='mr-1.5 h-4 w-4' />
          Add Skill Group
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className='space-y-4 rounded-2xl border border-lime-400/30 bg-[#11110f] p-6'
        >
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-semibold'>
              {editingId ? 'Edit Skill Group' : 'New Skill Group'}
            </h3>
            <button
              type='button'
              onClick={() => setShowForm(false)}
              className='rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-[1fr_120px]'>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Category Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder='e.g. Frontend'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Order
              </label>
              <Input
                type='number'
                value={order}
                onChange={(e) => setOrder(Number(e.target.value) || 0)}
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
          </div>

          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Skills (comma-separated) *
            </label>
            <Input
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              placeholder='React.js, Next.js, Tailwind CSS, TypeScript'
              required
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>

          <div className='flex justify-end gap-2'>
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
              {saving ? 'Saving...' : 'Save Skill Group'}
            </Button>
          </div>
        </form>
      )}

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {skills.map((group, idx) => (
          <div
            key={group.id}
            className='rounded-2xl border border-white/10 bg-[#11110f] p-5'
          >
            <div className='mb-3 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <span className='font-mono text-xs font-bold text-lime-400'>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className='font-bold'>{group.title}</h3>
              </div>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => openEdit(group)}
                  className='h-7 px-2 text-white/60 hover:text-white'
                >
                  <Pencil className='h-3.5 w-3.5' />
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => handleDelete(group.id)}
                  className='h-7 px-2 text-red-400/80 hover:text-red-300'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              </div>
            </div>

            <div className='flex flex-wrap gap-1.5'>
              {group.items.map((item) => (
                <span
                  key={item}
                  className='rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-white/80'
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
