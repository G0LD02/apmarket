'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError('Invalid email or password.');
        return;
      }

      /* 🔐 Check user role */
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/market');
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError || !profile) {
        router.replace('/market');
        return;
      }

      /* 🔁 Role-based redirect */
      if (profile.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/market');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div
        className="w-full max-w-md
    rounded-2xl
    border border-white/20
    bg-white/10
    backdrop-blur-xl
    shadow-2xl
    p-8
    transition-all"
      >
        <button
          type="button"
          onClick={() => router.push('/')}
          className="
                    mb-4 inline-flex items-center gap-2
                    text-sm text-[var(--color-text-muted)]
                    hover:text-[var(--color-primary)]
                    transition
  "
        >
          ← Back
        </button>

        <h1 className="text-2xl font-semibold mb-2">Sign in</h1>
        <p className="text-sm text-[var(--color-text-muted)] mb-6">
          Use your APU email and password.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="TPxxxxxx@mail.apu.edu.my"
              className="w-full rounded-xl
                        bg-white/10
                        border border-white/20
                        px-4 py-2.5
                        text-sm
                        backdrop-blur
                        focus:outline-none
                        focus:ring-2 focus:ring-[var(--color-primary)]
                        transition"
              disabled={loading}
            />

            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl
                        bg-white/10
                        border border-white/20
                        px-4 py-2.5
                        text-sm
                        backdrop-blur
                        focus:outline-none
                        focus:ring-2 focus:ring-[var(--color-primary)]
                        transition"
              disabled={loading}
            />
          </div>

          {error && (
            <p className="text-sm text-[var(--color-danger)]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl
  bg-[var(--color-primary)]
  hover:bg-[var(--color-primary-hover)]
  text-white
  py-2.5
  font-medium
  transition
  disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
