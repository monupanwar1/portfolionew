'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { ExperienceItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type ExperienceManagerProps = {
  experiences: ExperienceItem[];
  onChange: (experiences: ExperienceItem[]) => void;
};

export default function ExperienceManager({
  experiences,
  onChange,
}: ExperienceManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [period, setPeriod] = useState('');
  const [type, setType] = useState('Full-time');
  const [highlightsText, setHighlightsText] = useState('');
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditingId(null);
    setRole('');
    setCompany('');
    setPeriod('');
    setType('Full-time');
    setHighlightsText('');
    setOrder(experiences.length);
    setShowForm(true);
  }

  function openEdit(exp: ExperienceItem) {
    setEditingId(exp.id);
    setRole(exp.role);
    setCompany(exp.company);
    setPeriod(exp.period);
    setType(exp.type);
    setHighlightsText(exp.highlights.join('\n'));
    setOrder(exp.order);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const isEdit = Boolean(editingId) && !editingId?.startsWith('default-');
      const url = isEdit
        ? `/api/experiences/${editingId}`
        : '/api/experiences';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, company, period, type, highlights, order }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save experience');
        return;
      }

      if (isEdit) {
        onChange(experiences.map((x) => (x.id === editingId ? data : x)));
        toast.success('Experience updated');
      } else {
        const filtered = experiences.filter((x) => x.id !== editingId);
        onChange([...filtered, data].sort((a, b) => a.order - b.order));
        toast.success('Experience added');
      }
      setShowForm(false);
    } catch {
      toast.error('Failed to save experience');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (id.startsWith('default-')) {
      toast.error('Seed data to PostgreSQL first to delete default items');
      return;
    }
    if (!confirm('Delete this experience entry?')) return;
    try {
      const res = await fetch(`/api/experiences/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete');
        return;
      }
      onChange(experiences.filter((x) => x.id !== id));
      toast.success('Experience deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Experience</h2>
          <p className='text-sm text-white/55'>
            Manage roles, internships, and career highlights.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
        >
          <Plus className='mr-1.5 h-4 w-4' />
          Add Experience
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className='space-y-4 rounded-2xl border border-lime-400/30 bg-[#11110f] p-6'
        >
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-semibold'>
              {editingId ? 'Edit Experience' : 'New Experience'}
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
                Role / Title *
              </label>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder='e.g. Frontend Developer Intern'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Company *
              </label>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder='e.g. Acme Corp · Remote'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Period *
              </label>
              <Input
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder='e.g. May 2026 — Aug 2026'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <label className='block text-xs font-medium text-white/75'>
                  Type
                </label>
                <Input
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  placeholder='Internship / Freelance'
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
          </div>

          <div className='space-y-1.5'>
            <label className='block text-xs font-medium text-white/75'>
              Highlights (one per line)
            </label>
            <Textarea
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              rows={4}
              placeholder='Shipped 10+ UI features...&#10;Built unified chat experience...'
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
              {saving ? 'Saving...' : 'Save Experience'}
            </Button>
          </div>
        </form>
      )}

      <div className='space-y-3'>
        {experiences.map((exp, idx) => (
          <div
            key={exp.id}
            className='rounded-2xl border border-white/10 bg-[#11110f] p-5'
          >
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <div>
                <div className='flex items-center gap-2.5'>
                  <span className='font-mono text-xs font-bold text-lime-400'>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className='text-lg font-bold'>{exp.role}</h3>
                  <span className='rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/70'>
                    {exp.type}
                  </span>
                </div>
                <p className='mt-1 text-sm text-white/60'>
                  {exp.company} · <span className='text-white/45'>{exp.period}</span>
                </p>
              </div>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => openEdit(exp)}
                  className='h-8 px-2.5 text-white/70 hover:text-white'
                >
                  <Pencil className='h-3.5 w-3.5' />
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => handleDelete(exp.id)}
                  className='h-8 px-2.5 text-red-400/80 hover:text-red-300'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              </div>
            </div>
            {exp.highlights.length > 0 && (
              <ul className='mt-3 space-y-1 text-sm text-white/70'>
                {exp.highlights.map((h, i) => (
                  <li key={i} className='flex gap-2'>
                    <span className='text-lime-400'>•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
