'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { ServiceItem, ServiceStackItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type ServicesManagerProps = {
  services: ServiceItem[];
  onChange: (services: ServiceItem[]) => void;
};

export default function ServicesManager({
  services,
  onChange,
}: ServicesManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [number, setNumber] = useState('(01)');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stack, setStack] = useState<ServiceStackItem[]>([
    { number: '01', stacks: '' },
  ]);
  const [order, setOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditingId(null);
    setNumber(`(${String(services.length + 1).padStart(2, '0')})`);
    setTitle('');
    setDescription('');
    setStack([{ number: '01', stacks: '' }]);
    setOrder(services.length);
    setShowForm(true);
  }

  function openEdit(service: ServiceItem) {
    setEditingId(service.id);
    setNumber(service.number);
    setTitle(service.title);
    setDescription(service.description);
    setStack(
      service.stack.length > 0 ? service.stack : [{ number: '01', stacks: '' }],
    );
    setOrder(service.order);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanStack = stack.filter((s) => s.stacks.trim().length > 0);
    setSaving(true);
    try {
      const isEdit = Boolean(editingId) && !editingId?.startsWith('default-');
      const url = isEdit ? `/api/services/${editingId}` : '/api/services';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number,
          title,
          description,
          stack: cleanStack,
          order,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to save service');
        return;
      }

      if (isEdit) {
        onChange(services.map((s) => (s.id === editingId ? data : s)));
        toast.success('Service updated');
      } else {
        const filtered = services.filter((s) => s.id !== editingId);
        onChange([...filtered, data].sort((a, b) => a.order - b.order));
        toast.success('Service added');
      }
      setShowForm(false);
    } catch {
      toast.error('Failed to save service');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (id.startsWith('default-')) {
      toast.error('Seed data to PostgreSQL first to delete default items');
      return;
    }
    if (!confirm('Delete this service?')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete');
        return;
      }
      onChange(services.filter((s) => s.id !== id));
      toast.success('Service deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Services</h2>
          <p className='text-sm text-white/55'>
            Manage the &ldquo;What I Do&rdquo; service cards and tech stacks.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
        >
          <Plus className='mr-1.5 h-4 w-4' />
          Add Service
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className='space-y-4 rounded-2xl border border-lime-400/30 bg-[#11110f] p-6'
        >
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-semibold'>
              {editingId ? 'Edit Service' : 'New Service'}
            </h3>
            <button
              type='button'
              onClick={() => setShowForm(false)}
              className='rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-[120px_1fr_100px]'>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Label *
              </label>
              <Input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder='(01)'
                required
                className='border-white/15 bg-[#080807] text-white'
              />
            </div>
            <div className='space-y-1.5'>
              <label className='block text-xs font-medium text-white/75'>
                Service Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder='Full-Stack Development'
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
              Description *
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              className='border-white/15 bg-[#080807] text-white'
            />
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <label className='text-xs font-medium text-white/75'>
                Stack Rows
              </label>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() =>
                  setStack([
                    ...stack,
                    {
                      number: String(stack.length + 1).padStart(2, '0'),
                      stacks: '',
                    },
                  ])
                }
                className='h-7 border-white/15 bg-white/5 text-xs text-white'
              >
                + Add Row
              </Button>
            </div>
            {stack.map((row, idx) => (
              <div key={idx} className='flex gap-2'>
                <Input
                  value={row.number}
                  onChange={(e) => {
                    const next = [...stack];
                    next[idx] = { ...row, number: e.target.value };
                    setStack(next);
                  }}
                  className='w-20 border-white/15 bg-[#080807] text-white'
                />
                <Input
                  value={row.stacks}
                  onChange={(e) => {
                    const next = [...stack];
                    next[idx] = { ...row, stacks: e.target.value };
                    setStack(next);
                  }}
                  placeholder='React, Next.js, Tailwind, TypeScript'
                  className='border-white/15 bg-[#080807] text-white'
                />
                {stack.length > 1 && (
                  <Button
                    type='button'
                    size='sm'
                    variant='ghost'
                    onClick={() =>
                      setStack(stack.filter((_, i) => i !== idx))
                    }
                    className='text-red-400 hover:text-red-300'
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                )}
              </div>
            ))}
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
              {saving ? 'Saving...' : 'Save Service'}
            </Button>
          </div>
        </form>
      )}

      <div className='space-y-3'>
        {services.map((service) => (
          <div
            key={service.id}
            className='rounded-2xl border border-white/10 bg-[#11110f] p-5'
          >
            <div className='flex items-start justify-between gap-3'>
              <div>
                <div className='flex items-center gap-2.5'>
                  <span className='font-mono text-sm font-bold text-lime-400'>
                    {service.number}
                  </span>
                  <h3 className='text-lg font-bold'>{service.title}</h3>
                </div>
                <p className='mt-2 text-sm text-white/65'>
                  {service.description}
                </p>
              </div>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => openEdit(service)}
                  className='h-8 px-2.5 text-white/70 hover:text-white'
                >
                  <Pencil className='h-3.5 w-3.5' />
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  onClick={() => handleDelete(service.id)}
                  className='h-8 px-2.5 text-red-400/80 hover:text-red-300'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              </div>
            </div>
            {service.stack.length > 0 && (
              <div className='mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-3'>
                {service.stack.map((item, i) => (
                  <div
                    key={i}
                    className='rounded-lg border border-white/10 bg-[#080807] px-3 py-2 text-xs'
                  >
                    <span className='mr-2 font-mono text-lime-400'>
                      {item.number}
                    </span>
                    <span className='text-white/80'>{item.stacks}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
