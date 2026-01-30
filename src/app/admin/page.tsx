'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Profile = {
  id: string;
  role: 'user' | 'admin';
};

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();

      // Not logged in
      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const userId = sessionData.session.user.id;

      // Fetch profile
      const { data, error } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', userId)
        .single();

      // Profile missing or error
      if (error || !data) {
        router.replace('/market');
        return;
      }

      // Not an admin
      if (data.role !== 'admin') {
        router.replace('/market');
        return;
      }

      setProfile(data as Profile);
      setLoading(false);
    };

    init();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          Checking admin access…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <main className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-2">Admin Dashboard</h1>

        <p className="text-sm text-[var(--color-text-muted)]">
          Welcome. You have administrator access.
        </p>

        {/* Dashboard content will be added in Phase 8.2 */}
      </main>
    </div>
  );
}
