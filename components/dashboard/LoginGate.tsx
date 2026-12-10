'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, ArrowRight, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginGate({
  passwordConfigured,
}: {
  passwordConfigured: boolean;
}) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-[#080807] px-4 font-sans text-white'>
      <div className='w-full max-w-md rounded-2xl border border-white/10 bg-[#11110f] p-8 shadow-2xl'>
        <div className='mb-6 flex items-center gap-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400'>
            <Lock className='h-5 w-5' />
          </div>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-lime-400'>
              Portfolio CRM
            </p>
            <h1 className='text-xl font-bold tracking-tight'>Admin Access</h1>
          </div>
        </div>

        {!passwordConfigured && (
          <div className='mb-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200'>
            <AlertTriangle className='mt-0.5 h-4 w-4 shrink-0 text-amber-400' />
            <span>
              <code className='font-mono text-amber-300'>ADMIN_PASSWORD</code> is
              not set in your <code className='font-mono'>.env</code> file. Add
              it and restart the server to sign in.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label
              htmlFor='admin-password'
              className='mb-1.5 block text-xs font-medium text-white/70'
            >
              Admin Password
            </label>
            <div className='relative'>
              <Input
                id='admin-password'
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Enter ADMIN_PASSWORD'
                required
                className='border-white/15 bg-[#080807] pr-10 text-white placeholder:text-white/35 focus-visible:ring-lime-400'
              />
              <button
                type='button'
                onClick={() => setShowPassword((prev) => !prev)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white'
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className='h-4 w-4' />
                ) : (
                  <Eye className='h-4 w-4' />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className='rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300'>
              {error}
            </p>
          )}

          <Button
            type='submit'
            disabled={loading || !passwordConfigured}
            className='w-full rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
          >
            {loading ? 'Signing in...' : 'Enter Dashboard'}
            <ArrowRight className='ml-2 h-4 w-4' />
          </Button>
        </form>
      </div>
    </div>
  );
}
