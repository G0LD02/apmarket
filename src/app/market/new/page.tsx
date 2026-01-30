'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const CATEGORIES = [
  'Books',
  'Electronics',
  'Furniture',
  'Clothing',
  'Accessories',
  'Other',
];

export default function CreateListingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);

  const [price, setPrice] = useState<number | ''>('');

  // Milestone 5.4 — Image upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace('/auth/login');
        return;
      }
      setLoading(false);
    };

    checkSession();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title || !description || !category) {
      setError('Title, description, and category are required.');
      return;
    }

    const numericPrice = price === '' ? 0 : Number(price);
    if (numericPrice < 0) {
      setError('Price cannot be negative.');
      return;
    }

    try {
      setSubmitting(true);

      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;

      if (!userId) {
        setError('Authentication error. Please log in again.');
        return;
      }

      // ---------- Image upload (optional) ----------
      let imageUrl: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${userId}-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('listing-images')
          .upload(fileName, imageFile);

        if (uploadError) {
          setError('Image upload failed.');
          setSubmitting(false);
          return;
        }

        const { data } = supabase.storage
          .from('listing-images')
          .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }
      // --------------------------------------------

      const { error: insertError } = await supabase.from('listings').insert({
        seller_id: userId,
        title: title.trim(),
        description: description.trim(),
        category,
        price: numericPrice,
        status: 'active',
        image_url: imageUrl,
      });

      if (insertError) {
        setError(insertError.message);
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_60%)]">
      <main className="max-w-xl mx-auto px-4 py-14">
        <div
          className="
    rounded-2xl
    border border-white/20
    bg-white/10
    backdrop-blur-xl
    shadow-xl
    p-8
    animate-fade-in
  "
        >
          <h1 className="text-3xl font-semibold tracking-tight mb-2">
            Create Listing
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">
            Share an item with the APMarket community.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Calculus Textbook"
                className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-3 py-2.5
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  hover:border-white/40
  transition"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the condition, usage, etc."
                rows={4}
                className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-3 py-2.5
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  hover:border-white/40
  transition"
              />
            </div>

            <div className="relative">
              <label className="block text-sm mb-1">Category</label>

              <button
                type="button"
                onClick={() => setCategoryOpen((v) => !v)}
                className="
      w-full flex justify-between items-center
      rounded-xl
      bg-white/10
      border border-white/20
      px-4 py-2.5
      backdrop-blur
      hover:border-white/40
      transition
    "
              >
                <span
                  className={
                    category ? 'text-white' : 'text-[var(--color-text-muted)]'
                  }
                >
                  {category || 'Select a category'}
                </span>
                <span className="text-xs opacity-70">▾</span>
              </button>

              {categoryOpen && (
                <div
                  className="
        absolute z-50 mt-2 w-full
        rounded-xl
        border border-white/20
        bg-[var(--color-surface)]/90
        backdrop-blur-xl
        shadow-xl
        overflow-hidden
        animate-scale-in
      "
                >
                  {CATEGORIES.map((cat, i) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setCategoryOpen(false);
                      }}
                      className={`
            w-full text-left px-4 py-2.5 text-sm
            transition
            ${
              category === cat
                ? 'bg-[var(--color-primary)] text-white'
                : 'hover:bg-white/10'
            }
            ${i !== CATEGORIES.length - 1 ? 'border-b border-white/10' : ''}
          `}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Image upload */}
            <div>
              <label className="block text-sm mb-1">Listing Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="
    w-full text-sm
    file:mr-4
    file:rounded-lg
    file:border-0
    file:bg-[var(--color-primary)]
    file:text-white
    file:px-4
    file:py-2
    file:text-sm
    hover:file:bg-[var(--color-primary-hover)]
    transition
  "
              />
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Optional. JPG or PNG recommended.
              </p>
            </div>

            <hr className="border-white/10 my-2" />

            <div>
              <label className="block text-sm mb-1">Price (MYR)</label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder="0 for FREE"
                className="w-full rounded-xl
  bg-white/10
  border border-white/20
  px-3 py-2.5
  backdrop-blur
  focus:outline-none
  focus:ring-2 focus:ring-[var(--color-primary)]
  hover:border-white/40
  transition"
              />
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Set price to 0 to give the item for free.
              </p>
            </div>

            {error && (
              <p className="text-sm text-[var(--color-danger)]">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 rounded-xl
  border border-white/20
  bg-white/5
  py-2.5 text-sm
  hover:bg-white/15
  transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl
  bg-[var(--color-primary)]
  hover:bg-[var(--color-primary-hover)]
  text-white
  py-2.5
  text-sm font-medium
  shadow-lg shadow-[var(--color-primary)]/20
  transition
  disabled:opacity-60"
              >
                {submitting ? 'Creating…' : 'Create Listing'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
