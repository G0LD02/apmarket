'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const listingId = params.id as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [receiverId, setReceiverId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const currentUserId = sessionData.session.user.id;
      setUserId(currentUserId);

      // Fetch listing to determine seller
      const { data: listing } = await supabase
        .from('listings')
        .select('seller_id')
        .eq('id', listingId)
        .single();

      if (!listing) {
        router.replace('/market');
        return;
      }

      const otherUserId =
        listing.seller_id === currentUserId ? null : listing.seller_id;

      setReceiverId(otherUserId);

      // Fetch messages
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('listing_id', listingId)
        .order('created_at', { ascending: true });

      setMessages(msgs ?? []);
    };

    init();
  }, [listingId, router]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !userId || !receiverId) return;

    const { error } = await supabase.from('messages').insert({
      listing_id: listingId,
      sender_id: userId,
      receiver_id: receiverId,
      content: newMessage.trim(),
    });

    if (!error) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender_id: userId,
          receiver_id: receiverId,
          content: newMessage.trim(),
          created_at: new Date().toISOString(),
        },
      ]);
      setNewMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <main className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-screen">
        <button
          onClick={() => router.back()}
          className="text-sm text-[var(--color-text-muted)] mb-4"
        >
          ← Back
        </button>

        <div className="flex-1 overflow-y-auto border border-[var(--color-border)] rounded-xl p-4 mb-4">
          {messages.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">
              No messages yet.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`mb-3 flex ${
                  msg.sender_id === userId ? 'justify-end' : 'justify-start'
                }`}
              >
                <div className="max-w-xs rounded-xl px-3 py-2 text-sm bg-[var(--color-border)]">
                  {msg.content}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm"
          />
          <button
            onClick={sendMessage}
            className="bg-[var(--color-primary)] text-white px-4 py-2 rounded-xl text-sm"
          >
            Send
          </button>
        </div>
      </main>
    </div>
  );
}
