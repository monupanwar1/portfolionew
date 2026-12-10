'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Mail,
  Search,
  Trash2,
  Copy,
  Check,
  Inbox,
  MessageSquare,
} from 'lucide-react';
import { ContactItem } from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type ContactsManagerProps = {
  contacts: ContactItem[];
  onChange: (contacts: ContactItem[]) => void;
};

const STATUSES = ['ALL', 'NEW', 'READ', 'REPLIED', 'ARCHIVED'] as const;

const STATUS_BADGE: Record<string, string> = {
  NEW: 'border-lime-400/40 bg-lime-400/15 text-lime-300',
  READ: 'border-sky-400/40 bg-sky-400/15 text-sky-300',
  REPLIED: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300',
  ARCHIVED: 'border-white/15 bg-white/5 text-white/50',
};

export default function ContactsManager({
  contacts,
  onChange,
}: ContactsManagerProps) {
  const [filter, setFilter] = useState<(typeof STATUSES)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    contacts[0]?.id ?? null,
  );
  const [notesDraft, setNotesDraft] = useState<string>(
    contacts[0]?.notes ?? '',
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (filter !== 'ALL' && c.status !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [contacts, filter, search]);

  const selected = useMemo(
    () => contacts.find((c) => c.id === selectedId) ?? filtered[0] ?? null,
    [contacts, selectedId, filtered],
  );

  function handleSelect(contact: ContactItem) {
    setSelectedId(contact.id);
    setNotesDraft(contact.notes ?? '');
    if (contact.status === 'NEW') {
      void updateContact(contact.id, { status: 'READ' }, true);
    }
  }

  async function updateContact(
    id: string,
    payload: { status?: string; notes?: string | null },
    silent = false,
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const updated = await res.json();
      if (!res.ok) {
        if (!silent) toast.error(updated.error || 'Failed to update lead');
        return;
      }
      onChange(contacts.map((c) => (c.id === id ? { ...c, ...updated } : c)));
      if (!silent) toast.success('Lead updated');
    } catch {
      if (!silent) toast.error('Failed to update lead');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this contact message?')) return;
    try {
      const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete lead');
        return;
      }
      const next = contacts.filter((c) => c.id !== id);
      onChange(next);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
        setNotesDraft(next[0]?.notes ?? '');
      }
      toast.success('Lead deleted');
    } catch {
      toast.error('Failed to delete lead');
    }
  }

  async function copyEmail(email: string, id: string) {
    await navigator.clipboard.writeText(email);
    setCopiedId(id);
    toast.success('Email copied');
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className='space-y-6'>
      <div>
        <h2 className='text-2xl font-bold tracking-tight'>
          CRM Leads &amp; Inbox
        </h2>
        <p className='text-sm text-white/55'>
          Track incoming contact form submissions, update lead status, and keep
          notes.
        </p>
      </div>

      {/* Filters & Search */}
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <div className='flex flex-wrap gap-1.5'>
          {STATUSES.map((s) => (
            <button
              key={s}
              type='button'
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                filter === s
                  ? 'bg-lime-400 text-[#080807]'
                  : 'border border-white/10 bg-[#11110f] text-white/65 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className='relative w-full sm:w-64'>
          <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40' />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search name, email, message...'
            className='border-white/15 bg-[#11110f] pl-9 text-sm text-white placeholder:text-white/35'
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className='flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#11110f] py-16 text-center'>
          <Inbox className='mb-3 h-8 w-8 text-white/30' />
          <p className='text-sm font-medium text-white/70'>No leads found</p>
          <p className='mt-1 text-xs text-white/45'>
            Messages submitted via your portfolio contact form will appear here.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-[0.95fr_1.35fr]'>
          {/* List */}
          <div className='max-h-[600px] space-y-2 overflow-y-auto pr-1'>
            {filtered.map((contact) => {
              const isSelected = selected?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  type='button'
                  onClick={() => handleSelect(contact)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-lime-400/50 bg-lime-400/[0.06]'
                      : 'border-white/10 bg-[#11110f] hover:border-white/25'
                  }`}
                >
                  <div className='mb-1 flex items-center justify-between gap-2'>
                    <span className='truncate font-semibold text-white'>
                      {contact.name}
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        STATUS_BADGE[contact.status] ?? STATUS_BADGE.NEW
                      }`}
                    >
                      {contact.status}
                    </span>
                  </div>
                  <p className='truncate text-xs text-white/50'>
                    {contact.email}
                  </p>
                  <p className='mt-2 line-clamp-2 text-xs text-white/70'>
                    {contact.message}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          {selected && (
            <div className='flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11110f] p-6'>
              <div className='space-y-5'>
                <div className='flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4'>
                  <div>
                    <h3 className='text-xl font-bold'>{selected.name}</h3>
                    <div className='mt-1 flex items-center gap-2 text-sm text-white/60'>
                      <span>{selected.email}</span>
                      <button
                        type='button'
                        onClick={() => copyEmail(selected.email, selected.id)}
                        className='rounded p-1 hover:bg-white/10 hover:text-lime-400'
                        title='Copy email'
                      >
                        {copiedId === selected.id ? (
                          <Check className='h-3.5 w-3.5 text-lime-400' />
                        ) : (
                          <Copy className='h-3.5 w-3.5' />
                        )}
                      </button>
                    </div>
                    <p className='mt-1 text-xs text-white/40'>
                      Received {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className='flex items-center gap-2'>
                    <a
                      href={`mailto:${selected.email}?subject=Re: Portfolio Inquiry`}
                      onClick={() => {
                        if (selected.status !== 'REPLIED') {
                          void updateContact(
                            selected.id,
                            { status: 'REPLIED' },
                            true,
                          );
                        }
                      }}
                      className='inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3 py-2 text-xs font-semibold text-[#080807] hover:bg-lime-300'
                    >
                      <Mail className='h-3.5 w-3.5' />
                      Reply
                    </a>
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      onClick={() => handleDelete(selected.id)}
                      className='text-red-400 hover:bg-red-500/10 hover:text-red-300'
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </div>
                </div>

                <div>
                  <p className='mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/50'>
                    <MessageSquare className='h-3.5 w-3.5 text-lime-400' />
                    Message
                  </p>
                  <div className='whitespace-pre-wrap rounded-xl border border-white/10 bg-[#080807] p-4 text-sm leading-relaxed text-white/85'>
                    {selected.message}
                  </div>
                </div>

                <div className='space-y-2'>
                  <label className='block text-xs font-semibold uppercase tracking-wider text-white/50'>
                    Lead Status
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {(['NEW', 'READ', 'REPLIED', 'ARCHIVED'] as const).map(
                      (status) => (
                        <button
                          key={status}
                          type='button'
                          onClick={() =>
                            updateContact(selected.id, { status })
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            selected.status === status
                              ? 'border-lime-400 bg-lime-400/20 text-lime-300'
                              : 'border-white/10 bg-[#080807] text-white/60 hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className='space-y-2'>
                  <label className='block text-xs font-semibold uppercase tracking-wider text-white/50'>
                    CRM Notes
                  </label>
                  <Textarea
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    rows={3}
                    placeholder='Follow-up date, budget, project scope...'
                    className='border-white/15 bg-[#080807] text-sm text-white placeholder:text-white/35'
                  />
                  <div className='flex justify-end'>
                    <Button
                      type='button'
                      size='sm'
                      disabled={saving}
                      onClick={() =>
                        updateContact(selected.id, { notes: notesDraft })
                      }
                      className='rounded-lg bg-white/10 text-white hover:bg-white/20'
                    >
                      {saving ? 'Saving...' : 'Save Notes'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
