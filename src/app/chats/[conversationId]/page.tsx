'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Message = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

type Conversation = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  status:
    | 'open'
    | 'offer_pending'
    | 'offer_accepted'
    | 'payment_pending'
    | 'sold';
  payment_method: 'cash' | 'online' | null;
  listings: {
    title: string;
  }[];
};

type Offer = {
  id: string;
  amount: number;
  created_by: string;
  status: 'pending' | 'accepted' | 'rejected';
};

export default function ConversationPage() {
  const router = useRouter();
  const params = useParams();
  const conversationId = params.conversationId as string;

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  const [offer, setOffer] = useState<Offer | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState<number | ''>('');

  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    const { data } = await supabase
      .from('messages')
      .select('id, sender_id, content, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
    }
  };

  const fetchDealState = async () => {
    // Fetch conversation
    const { data: conv } = await supabase
      .from('conversations')
      .select(
        `
      id,
      listing_id,
      buyer_id,
      seller_id,
      status,
      payment_method,
      listings ( title )
    `
      )
      .eq('id', conversationId)
      .single();

    if (conv) {
      setConversation(conv as Conversation);
    }

    // Fetch offer
    const { data: existingOffer } = await supabase
      .from('offers')
      .select('id, amount, created_by, status')
      .eq('conversation_id', conversationId)
      .single();

    setOffer(existingOffer ?? null);
  };

  useEffect(() => {
    if (!conversationId) return;
    if (conversation?.status === 'sold') return;

    const interval = setInterval(() => {
      fetchDealState();
    }, 1000);

    return () => clearInterval(interval);
  }, [conversationId, conversation?.status]);

  useEffect(() => {
    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const uid = sessionData.session.user.id;
      setUserId(uid);

      const { data: conv } = await supabase
        .from('conversations')
        .select(
          `
          id,
          listing_id,
          buyer_id,
          seller_id,
          status,
          payment_method,
          listings ( title )
        `
        )
        .eq('id', conversationId)
        .single();

      if (!conv) {
        router.replace('/chats');
        return;
      }

      setConversation(conv as Conversation);

      await fetchMessages();

      const { data: existingOffer } = await supabase
        .from('offers')
        .select('id, amount, created_by, status')
        .eq('conversation_id', conversationId)
        .single();

      if (existingOffer) setOffer(existingOffer as Offer);

      setLoading(false);
    };

    init();
  }, [conversationId, router]);

  useEffect(() => {
    if (!conversationId) return;

    const interval = setInterval(() => {
      fetchMessages();
    }, 1000); // every 1 seconds

    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, offer, conversation?.status]);

  const isBuyer = userId === conversation?.buyer_id;
  const isSeller = userId === conversation?.seller_id;
  const isSold = conversation?.status === 'sold';
  const isPaymentPending = conversation?.status === 'payment_pending';

  const sendMessage = async () => {
    if (isSold) return;
    if (!newMessage.trim() || !userId || !conversation) return;

    const { error } = await supabase.from('messages').insert({
      conversation_id: conversation.id,
      sender_id: userId,
      content: newMessage.trim(),
    });

    if (!error) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          sender_id: userId,
          content: newMessage.trim(),
          created_at: new Date().toISOString(),
        },
      ]);
      setNewMessage('');
    }
  };

  const submitOffer = async () => {
    if (isSold || conversation?.status !== 'open') return;
    if (!offerAmount || !userId || !conversation) return;

    const { data, error: offerError } = await supabase
      .from('offers')
      .insert({
        conversation_id: conversation.id,
        amount: Number(offerAmount),
        created_by: userId,
        status: 'pending',
      })
      .select()
      .single();

    if (offerError || !data) {
      console.error('Offer insert failed:', offerError);
      return;
    }

    const { error: convError } = await supabase
      .from('conversations')
      .update({ status: 'offer_pending' })
      .eq('id', conversation.id);

    if (convError) {
      console.error('Conversation update (offer_pending) failed:', convError);
      return;
    }

    setOffer(data as Offer);
    setConversation({ ...conversation, status: 'offer_pending' });
    setShowOfferModal(false);
    setOfferAmount('');
  };

  const acceptOffer = async () => {
    if (isSold || !offer || !conversation) return;

    const { data: updatedOffer, error: offerError } = await supabase
      .from('offers')
      .update({ status: 'accepted' })
      .eq('id', offer.id)
      .select()
      .single();

    if (offerError || !updatedOffer) {
      console.error('Offer accept failed:', offerError);
      return;
    }

    const { error: convError } = await supabase
      .from('conversations')
      .update({ status: 'offer_accepted' })
      .eq('id', conversation.id);

    if (convError) {
      console.error('Conversation update (offer_accepted) failed:', convError);
      return;
    }

    const { error: listingError } = await supabase
      .from('listings')
      .update({ status: 'pending' })
      .eq('id', conversation.listing_id);

    if (listingError) {
      console.error('Listing update (pending) failed:', listingError);
      return;
    }

    setOffer(updatedOffer as Offer);
    setConversation({ ...conversation, status: 'offer_accepted' });
  };

  const choosePaymentMethod = async (method: 'cash' | 'online') => {
    if (!conversation || !isBuyer || !offer || offer.status !== 'accepted')
      return;

    const { error } = await supabase
      .from('conversations')
      .update({
        status: 'payment_pending',
        payment_method: method,
      })
      .eq('id', conversation.id);

    if (error) {
      console.error('Payment method update failed:', error);
      return;
    }

    setConversation({
      ...conversation,
      status: 'payment_pending',
      payment_method: method,
    });

    setShowPaymentModal(false);
  };

  const cancelDeal = async () => {
    if (!conversation || conversation.status !== 'payment_pending') return;

    await supabase.from('deal_history').insert({
      conversation_id: conversation.id,
      listing_id: conversation.listing_id,
      buyer_id: conversation.buyer_id,
      seller_id: conversation.seller_id,
      amount: offer?.amount ?? null,
      payment_method: conversation.payment_method,
      outcome: 'cancelled',
    });

    await supabase
      .from('listings')
      .update({ status: 'active' })
      .eq('id', conversation.listing_id);

    await supabase
      .from('conversations')
      .update({
        status: 'open',
        payment_method: null,
      })
      .eq('id', conversation.id);

    await supabase
      .from('offers')
      .delete()
      .eq('conversation_id', conversation.id);

    setConversation({ ...conversation, status: 'open', payment_method: null });
    setOffer(null);
  };

  const completeSale = async () => {
    if (!conversation || !isSeller || conversation.status !== 'payment_pending')
      return;

    const { error: historyError } = await supabase.from('deal_history').insert({
      conversation_id: conversation.id,
      listing_id: conversation.listing_id,
      buyer_id: conversation.buyer_id,
      seller_id: conversation.seller_id,
      amount: offer?.amount ?? null,
      payment_method: conversation.payment_method,
      outcome: 'sold',
    });

    if (historyError) {
      console.error('Deal history insert failed:', historyError);
      return;
    }

    const { error: listingError } = await supabase
      .from('listings')
      .update({ status: 'sold' })
      .eq('id', conversation.listing_id);

    if (listingError) {
      console.error('Listing update (sold) failed:', listingError);
      return;
    }

    const { error: convError } = await supabase
      .from('conversations')
      .update({ status: 'sold' })
      .eq('id', conversation.id);

    if (convError) {
      console.error('Conversation update (sold) failed:', convError);
      return;
    }

    setConversation({ ...conversation, status: 'sold' });
  };

  if (loading || !conversation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </div>
    );
  }

  const makeOfferHidden = conversation.status !== 'open';
  const makeOfferDisabled = !!offer && offer.status === 'pending';

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <main className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-screen">
        <div className="mb-4 border-b border-[var(--color-border)] pb-3">
          <button
            onClick={() => router.push('/chats')}
            className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition"
          >
            ← Back to chats
          </button>

          <div className="mt-2 flex items-center justify-between">
            <h1 className="text-lg font-semibold">
              {conversation.listings?.[0]?.title}
            </h1>

            <span
              className={`
    text-[11px] px-3 py-1 rounded-full font-medium capitalize
    ${
      conversation.status === 'open'
        ? 'bg-blue-500/15 text-blue-400'
        : conversation.status === 'offer_pending'
        ? 'bg-yellow-500/15 text-yellow-400'
        : conversation.status === 'offer_accepted'
        ? 'bg-green-500/15 text-green-400'
        : conversation.status === 'payment_pending'
        ? 'bg-orange-500/15 text-orange-400'
        : 'bg-gray-500/15 text-gray-400'
    }
  `}
            >
              {conversation.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {offer && (
          <div className="mb-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] /60 p-5">
            <p className="text-xs uppercase tracking-wide text-(--color-text-muted) mb-1">
              Negotiation
            </p>
            <p className="text-sm mb-3">
              {offer.created_by === userId ? 'You' : 'The other user'} offered{' '}
              <span className="font-medium">MYR {offer.amount}</span>
            </p>

            {offer.status === 'pending' && offer.created_by !== userId && (
              <div className="flex gap-2">
                <button
                  onClick={acceptOffer}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm hover:opacity-90 transition"
                >
                  Accept
                </button>
                <button
                  onClick={() => setShowOfferModal(true)}
                  className="flex-1 border border-[var(--color-border)] py-2 rounded-lg text-sm hover:bg-[var(--color-border)]/40 transition"
                >
                  Counter Offer
                </button>
              </div>
            )}

            {offer.status === 'accepted' && (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-green-600 font-medium">
                  Offer accepted
                </p>

                {isBuyer && conversation.status === 'offer_accepted' && (
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="w-full bg-[var(--color-primary)] text-white py-2 rounded-lg text-sm"
                  >
                    Proceed to Payment
                  </button>
                )}

                {isBuyer && isPaymentPending && (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Payment method selected:{' '}
                    {conversation.payment_method?.toUpperCase()}
                  </p>
                )}

                {isSeller && isPaymentPending && (
                  <div className="space-y-2">
                    <button
                      onClick={completeSale}
                      className="mb-2 w-full border bg-green-600 border-[var(--color-border)] rounded-xl py-2 text-sm hover:bg-[var(--color-border)]/40 transition disabled:opacity-50"
                    >
                      Accept (Mark as Sold)
                    </button>
                    <button
                      onClick={cancelDeal}
                      className="mb-2 w-full border bg-red-600 border-[var(--color-border)] rounded-xl py-2 text-sm hover:bg-[var(--color-border)]/40 transition disabled:opacity-50"
                    >
                      Cancel Deal
                    </button>
                  </div>
                )}

                {isSold && (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Deal closed. Conversation locked.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto border border-[var(--color-border)] rounded-2xl bg-[var(--color-surface)]/40 p-4 mb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`mb-3 flex ${
                msg.sender_id === userId ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                  msg.sender_id === userId
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'bg-white/10 border border-white/10'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {!makeOfferHidden && (
          <button
            disabled={makeOfferDisabled}
            onClick={() => setShowOfferModal(true)}
            className="mb-2 w-full bg-green-600 text-white rounded-xl py-2.5 text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            Make Offer
          </button>
        )}

        {!isSold ? (
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/60 p-2">
            <input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
              placeholder="Type a message…"
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="bg-[var(--color-primary)] text-white px-5 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition"
            >
              Send
            </button>
          </div>
        ) : (
          <p className="text-center text-sm text-[var(--color-text-muted)]">
            Conversation closed.
          </p>
        )}
      </main>

      {showOfferModal && !isSold && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="w-full max-w-sm bg-[var(--color-surface)] rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Enter offer amount</h3>
            <input
              type="number"
              min="0"
              value={offerAmount}
              onChange={(e) =>
                setOfferAmount(
                  e.target.value === '' ? '' : Number(e.target.value)
                )
              }
              className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowOfferModal(false)}
                className="flex-1 border border-[var(--color-border)] py-2 rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={submitOffer}
                className="flex-1 bg-[var(--color-primary)] text-white py-2 rounded-lg text-sm"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && !isSold && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="w-full max-w-sm bg-[var(--color-surface)] rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">
              Choose payment method
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => choosePaymentMethod('cash')}
                className="mb-2 w-full border bg-green-600 border-[var(--color-border)] rounded-xl py-2 text-sm hover:bg-[var(--color-border)]/40 transition disabled:opacity-50"
              >
                Cash (meet in person)
              </button>
              <button
                disabled
                className="w-full bg-gray-400 text-white py-2 rounded-lg text-sm"
              >
                Online Payment (Coming Soon!)
              </button>
            </div>
            <button
              onClick={() => setShowPaymentModal(false)}
              className="mt-4 w-full text-sm text-[var(--color-text-muted)] hover:underline"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
