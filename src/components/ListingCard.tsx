import { useRouter } from 'next/navigation';

type ListingCardProps = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  image_url?: string | null;
};

export default function ListingCard({
  id,
  title,
  description,
  category,
  price,
  image_url,
}: ListingCardProps) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/market/${id}`)}
      className="
        group cursor-pointer rounded-2xl border border-[var(--color-border)]
        bg-[var(--color-surface)] p-4
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-lg
        active:translate-y-0 active:shadow-md
      "
    >
      {/* Image */}
      {image_url && (
        <div className="mb-4 h-44 w-full overflow-hidden rounded-xl bg-[var(--color-border)]">
          <img
            src={image_url}
            alt={title}
            className="
              h-full w-full object-cover
              transition-transform duration-300 ease-out
              group-hover:scale-105
            "
          />
        </div>
      )}

      {/* Title & category */}
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold leading-snug line-clamp-2">
          {title}
        </h3>
        <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
          {category}
        </span>
      </div>

      {/* Description */}
      <p className="mb-4 text-sm text-[var(--color-text-muted)] line-clamp-2">
        {description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          {price === 0 ? 'FREE' : `MYR ${price}`}
        </span>

        <span
          className="
            text-xs text-[var(--color-text-muted)]
            transition-colors
            group-hover:text-[var(--color-primary)]
          "
        >
          View details →
        </span>
      </div>
    </div>
  );
}
