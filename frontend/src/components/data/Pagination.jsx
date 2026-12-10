import { cx } from "@/utils/cx";
import Icon from "@/components/ui/Icon";

export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  const btn =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-3 font-semibold";
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 pt-4"
    >
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
        className={cx(btn, "border-line bg-surface disabled:opacity-40")}
      >
        <Icon name="chevronLeft" size={18} />
      </button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          className={cx(
            btn,
            n === page
              ? "border-primary bg-primary text-on-primary"
              : "border-line bg-surface",
          )}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
        className={cx(btn, "border-line bg-surface disabled:opacity-40")}
      >
        <Icon name="chevronRight" size={18} />
      </button>
    </nav>
  );
}
