'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isApuEmail = (email: string) =>
    email.toLowerCase().endsWith('@mail.apu.edu.my');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email) {
      setError('Email is required.');
      return;
    }

    if (!isApuEmail(email)) {
      setError('Please use your APU email address (TPxxxxxx@mail.apu.edu.my).');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: 'http://localhost:3000/auth/complete-profile',
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setError(
            'An account with this email already exists. If this is a mistake, please contact the administrator.'
          );
        } else {
          setError(error.message);
        }
        return;
      }

      setMessage(
        'A verification link has been sent to your email. Please check your inbox.'
      );
      setEmail('');
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[var(--color-primary)]/10 via-transparent to-[var(--color-primary)]/10" />
      <div className="absolute inset-0 -z-10 backdrop-blur-2xl" />

      {/* Card */}
      <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl p-8 transition-all">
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

        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            Join APMarket
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Use your official APU email to get started
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-[var(--color-text-muted)]">
              APU Email
            </label>
            <input
              type="email"
              placeholder="TP072611@mail.apu.edu.my"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="
              w-full rounded-xl
              bg-white/10
              border border-white/20
              px-4 py-2.5
              text-sm
              text-[var(--color-text)]
              placeholder:text-[var(--color-text-muted)]
              focus:outline-none
              focus:ring-2
              focus:ring-[var(--color-primary)]
              transition
            "
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          {message && <p className="text-sm text-green-400">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="
            w-full mt-2
            rounded-xl
            bg-[var(--color-primary)]
            hover:bg-[var(--color-primary-hover)]
            text-white
            py-2.5
            text-sm font-medium
            transition
            active:scale-[0.98]
            disabled:opacity-60
          "
          >
            {loading ? 'Sending magic link…' : 'Send Magic Link'}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-[var(--color-text-muted)]">
          By continuing, you confirm you are an APU student.
        </p>
      </div>
    </div>
  );
}
