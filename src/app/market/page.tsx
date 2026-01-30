'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import ListingCard from '@/components/ListingCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Image from 'next/image';

interface Listing {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  image_url: string | null;
}

export default function MarketPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  // Search & filters
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>(
    'all'
  );

  // UI dropdown state
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);

  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;

      if (!sessionData.session) {
        router.replace('/auth/login');
        return;
      }

      const { data } = await supabase
        .from('listings')
        .select('id, title, description, category, price, image_url')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (data) setListings(data);
      setLoading(false);
    };

    init();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/');
  };

  // Filtering logic (UNCHANGED)
  const filteredListings = listings.filter((listing) => {
    const matchesQuery =
      query === '' ||
      listing.title.toLowerCase().includes(query.toLowerCase()) ||
      listing.description.toLowerCase().includes(query.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || listing.category === selectedCategory;

    const matchesPrice =
      priceFilter === 'all' ||
      (priceFilter === 'free' && listing.price === 0) ||
      (priceFilter === 'paid' && listing.price > 0);

    return matchesQuery && matchesCategory && matchesPrice;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Top Bar */}
      <header
        className="sticky top-0 z-50
  border-b border-white/20
  bg-white/10
  backdrop-blur-xl
  shadow-sm"
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="h-16 flex items-center gap-4">
            {/* Brand */}
            <button
              onClick={() => router.push('/market')}
              className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-[var(--color-border)]/40"
            >
              <div className="relative h-9 w-9">
                <Image
                  src="/logo.png"
                  alt="APMarket logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              <div className="leading-tight text-left">
                <div className="text-sm font-semibold group-hover:text-[var(--color-primary)] transition">
                  APMarket
                </div>
                <div className="text-xs text-[var(--color-text-muted)]">
                  Campus Marketplace
                </div>
              </div>
            </button>

            {/* Search */}
            <div className="flex-1 flex justify-center">
              <div className="relative w-full max-w-md">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
                  🔍
                </span>
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search items…"
                  className="pl-9
  bg-white/10
  border-white/20
  backdrop-blur
  focus:ring-2 focus:ring-[var(--color-primary)]
  hover:border-white/40
  transition"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
                variant="primary"
                onClick={() => router.push('/market/new')}
              >
                $ Sell
              </Button>

              <Button
                className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
                variant="outline"
                onClick={() => router.push('/chats')}
              >
                Chats
              </Button>

              <Button
                className="hover:text-white transition-all duration-200 hover:-translate-y-[1px]"
                variant="outline"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main
        className="max-w-6xl mx-auto px-4 py-10max-w-6xl mx-auto px-4 py-10
  animate-fade-in"
      >
        <h2 className="text-2xl font-semibold mb-6">Marketplace</h2>

        {/* Filters (NO BAR, NO SELECTS) */}
        <div className="mb-6 flex flex-wrap gap-3">
          {/* Category */}
          <div className="relative">
            <button
              onClick={() => {
                setCategoryOpen(!categoryOpen);
                setPriceOpen(false);
              }}
              className="flex items-center gap-2
  rounded-full
  border border-white/20
  bg-white/10
  px-4 py-2
  text-sm
  backdrop-blur
  hover:bg-white/20
  hover:border-white/40
  transition"
            >
              {selectedCategory === 'all' ? 'All Categories' : selectedCategory}
              <span className="text-xs">▾</span>
            </button>

            {categoryOpen && (
              <div
                className=" absolute z-50 mt-2
  rounded-xl
  border border-white/20
  bg-white/15
  backdrop-blur-xl
  shadow-2xl
  overflow-hidden"
              >
                {[
                  'all',
                  'Books',
                  'Electronics',
                  'Furniture',
                  'Clothing',
                  'Accessories',
                  'Other',
                ].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCategoryOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm transition ${
                      selectedCategory === cat
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'hover:bg-[var(--color-border)]/40'
                    }`}
                  >
                    {cat === 'all' ? 'All Categories' : cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Price */}
          <div className="relative">
            <button
              onClick={() => {
                setPriceOpen(!priceOpen);
                setCategoryOpen(false);
              }}
              className="flex items-center gap-2
  rounded-full
  border border-white/20
  bg-white/10
  px-4 py-2
  text-sm
  backdrop-blur
  hover:bg-white/20
  hover:border-white/40
  transition"
            >
              {priceFilter === 'all'
                ? 'All Prices'
                : priceFilter === 'free'
                ? 'FREE'
                : 'Paid'}
              <span className="text-xs">▾</span>
            </button>

            {priceOpen && (
              <div
                className="a absolute z-50 mt-2
  rounded-xl
  border border-white/20
  bg-white/15
  backdrop-blur-xl
  shadow-2xl
  overflow-hidden"
              >
                {[
                  { key: 'all', label: 'All Prices' },
                  { key: 'free', label: 'FREE' },
                  { key: 'paid', label: 'Paid' },
                ].map((p) => (
                  <button
                    key={p.key}
                    onClick={() => {
                      setPriceFilter(p.key as 'all' | 'free' | 'paid');
                      setPriceOpen(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm transition ${
                      priceFilter === p.key
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'hover:bg-[var(--color-border)]/40'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Listings */}
        {filteredListings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--color-text-muted)]">
              No listings match your filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                id={listing.id}
                title={listing.title}
                description={listing.description}
                category={listing.category}
                price={listing.price}
                image_url={listing.image_url}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
