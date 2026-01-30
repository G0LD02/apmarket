'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  image_url: string | null;
  seller_id: string; // ✅ required for conversations
};

export default function ListingDetailPage() {
  const router = useRouter();
  const params = useParams();
  const listingId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchListing = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;

      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const { data, error } = await supabase
        .from('listings')
        .select('id, title, description, category, price, image_url, seller_id')
        .eq('id', listingId)
        .eq('status', 'active')
        .single();

      if (error || !data) {
        setError('Listing not found.');
        setLoading(false);
        return;
      }

      setListing(data);
      setLoading(false);
    };

    fetchListing();

    return () => {
      active = false;
    };
  }, [listingId, router]);

  // ✅ Step 6.3 — Message Seller logic
  const handleMessageSeller = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUserId = sessionData.session?.user.id;

    if (!currentUserId || !listing) return;

    // ❌ Prevent self-messaging
    if (currentUserId === listing.seller_id) {
      return;
    }

    // 1️⃣ Check for existing conversation
    const { data: existingConversation } = await supabase
      .from('conversations')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('buyer_id', currentUserId)
      .single();

    if (existingConversation) {
      router.push(`/chats/${existingConversation.id}`);
      return;
    }

    // 2️⃣ Create new conversation
    const { data: newConversation, error } = await supabase
      .from('conversations')
      .insert({
        listing_id: listing.id,
        buyer_id: currentUserId,
        seller_id: listing.seller_id,
      })
      .select('id')
      .single();

    if (!error && newConversation) {
      router.push(`/chats/${newConversation.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-sm text-[var(--color-danger)]">{error}</p>
        <button
          onClick={() => router.push('/market')}
          className="text-sm text-[var(--color-primary)] hover:underline"
        >
          Back to marketplace
        </button>
      </div>
    );
  }

  if (!listing) return null;

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <main className="max-w-3xl mx-auto px-4 py-10">
        <button
          onClick={() => router.back()}
          className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-6"
        >
          ← Back
        </button>

        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          {/* Image */}
          {listing.image_url && (
            <div className="mb-6 overflow-hidden rounded-xl border border-[var(--color-border)]">
              <img
                src={listing.image_url}
                alt={listing.title}
                className="w-full max-h-[420px] object-contain bg-black/5"
              />
            </div>
          )}

          <div className="flex justify-between items-start mb-4">
            <h1 className="text-2xl font-semibold">{listing.title}</h1>
            <span className="text-sm text-[var(--color-text-muted)]">
              {listing.category}
            </span>
          </div>

          <div className="mb-4">
            <span className="text-lg font-medium">
              {listing.price === 0 ? 'FREE' : `MYR ${listing.price}`}
            </span>
          </div>

          {/* ✅ Message Seller (hidden for seller) */}
          {listing.seller_id !== undefined && (
            <button
              onClick={handleMessageSeller}
              className="mt-6 w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white py-2.5 rounded-xl text-sm font-medium"
            >
              Message Seller
            </button>
          )}

          <p className="mt-6 text-[var(--color-text-muted)] whitespace-pre-line">
            {listing.description}
          </p>
        </div>
      </main>
    </div>
  );
}
