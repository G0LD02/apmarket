'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Conversation = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  listings: {
  title: string;
  }[];
};

export default function ChatsInboxPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;

      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const uid = sessionData.session.user.id;
      setUserId(uid);

      const { data, error } = await supabase
        .from('conversations')
        .select(
          `
          id,
          listing_id,
          buyer_id,
          seller_id,
          created_at,
          listings ( title )
        `
        )
        .or(`buyer_id.eq.${uid},seller_id.eq.${uid}`)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setConversations(data as Conversation[]);
      }

      setLoading(false);
    };

    init();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Top back */}
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <button
          onClick={() => router.push('/market')}
          className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition"
        >
          ← Back to marketplace
        </button>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">Chats</h1>

        {conversations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-sm text-[var(--color-text-muted)]">
              No conversations yet.
            </p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              Start by messaging a seller from a listing.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv) => {
              const isBuyer = conv.buyer_id === userId;
              const roleLabel = isBuyer ? 'Buying' : 'Selling';

              return (
                <button
                  key={conv.id}
                  onClick={() => router.push(`/chats/${conv.id}`)}
                  className="
                    group w-full text-left rounded-2xl
    border border-white/10
    bg-white/5 backdrop-blur
    px-5 py-4
    transition-all duration-200
    hover:-translate-y-[2px]
    hover:bg-white/10
    hover:shadow-xl
    hover:border-[var(--color-primary)]/40
                  "
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="text-sm font-semibold group-hover:text-[var(--color-primary)] transition">
                      {conv.listings?.[0]?.title ?? 'Listing'}
                    </h3>

                    <span className="text-xs text-[var(--color-text-muted)]">
                      {new Date(conv.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Bottom row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`
      text-[11px] px-2 py-0.5 rounded-full font-medium
      ${
        isBuyer
          ? 'bg-blue-500/15 text-blue-400'
          : 'bg-green-500/15 text-green-400'
      }
    `}
                      >
                        {roleLabel}
                      </span>

                      <span className="text-xs text-[var(--color-text-muted)]">
                        Chat started
                      </span>
                    </div>

                    <span
                      className="
    text-xs font-medium
    text-[var(--color-text-muted)]
    group-hover:text-[var(--color-primary)]
    transition
  "
                    >
                      Open →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
