'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function CompleteProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');

  // Step 1 fields
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [nationality, setNationality] = useState('');
  const [tpNumber, setTpNumber] = useState('');

  // Step 2 fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace('/auth/signup');
        return;
      }
      setEmail(data.session.user.email ?? '');
      setLoading(false);
    };
    loadUser();
  }, [router]);

  const validateStepOne = () => {
    if (!fullName || !nickname || !nationality || !tpNumber) {
      setError('All fields are required.');
      return false;
    }

    if (!email.toLowerCase().startsWith(tpNumber.toLowerCase())) {
      setError('TP number must match your APU email.');
      return false;
    }

    return true;
  };

  const handleNext = () => {
    setError(null);
    if (validateStepOne()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);

      const { data: userData } = await supabase.auth.getUser();

      // Set password
      const { error: passwordError } = await supabase.auth.updateUser({
        password,
      });

      if (passwordError) {
        setError(passwordError.message);
        return;
      }

      // Insert profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: userData.user?.id,
        full_name: fullName,
        nickname,
        nationality,
        tp_number: tpNumber,
        role: 'user',
      });

      if (profileError) {
        setError(profileError.message);
        return;
      }

      router.replace('/market');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div
        className="w-full max-w-lg
                  rounded-2xl
                  border border-white/20
                  bg-white/10
                  backdrop-blur-xl
                  shadow-2xl
                  p-8
                  overflow-hidden
                  transition-all"
      >
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <div
              className={`h-1.5 flex-1 rounded-full transition ${
                step >= 1 ? 'bg-[var(--color-primary)]' : 'bg-white/20'
              }`}
            />
            <div
              className={`h-1.5 flex-1 rounded-full transition ${
                step === 2 ? 'bg-[var(--color-primary)]' : 'bg-white/20'
              }`}
            />
          </div>

          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            Step {step} of 2
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div
            className={`transition-all duration-500 ease-out ${
              step === 1 ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {step === 1 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-semibold">Your details</h1>

                <input
                  value={email}
                  disabled
                  className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
                />

                <input
                  placeholder="Full Name (TP Card)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
                />

                <input
                  placeholder="Nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
                />

                <input
                  placeholder="Nationality"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
                />

                <input
                  placeholder="TP072611"
                  value={tpNumber}
                  onChange={(e) => setTpNumber(e.target.value)}
                  className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
                />

                {error && (
                  <p className="text-sm text-[var(--color-danger)]">{error}</p>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full rounded-xl
  bg-[var(--color-primary)]
  hover:bg-[var(--color-primary-hover)]
  text-white
  py-2.5
  font-medium
  transition
  disabled:opacity-60"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h1 className="text-2xl font-semibold">Set your password</h1>

              <input
                type="password"
                placeholder="Password"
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
              />

              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-4 py-2.5
  text-sm
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  transition"
              />

              {error && (
                <p className="text-sm text-[var(--color-danger)]">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl
  bg-[var(--color-primary)]
  hover:bg-[var(--color-primary-hover)]
  text-white
  py-2.5
  font-medium
  transition
  disabled:opacity-60"
              >
                {submitting ? 'Creating account…' : 'Create account'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
