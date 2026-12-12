import { NavLink } from "react-router-dom";
import { cx } from "@/utils/cx";
import { levels } from "@/features/committee/committeeData";

/** Link tabs to switch between committee levels (works as real navigation, so URLs are shareable). */
export default function CommitteeTabs() {
  return (
    <nav
      aria-label="Committee levels"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      {levels.map((l) => (
        <NavLink
          key={l.key}
          to={`/committee/${l.key}`}
          className={({ isActive }) =>
            cx(
              "inline-flex min-h-11 shrink-0 items-center rounded-full border px-5 font-semibold whitespace-nowrap",
              isActive
                ? "border-primary bg-primary text-on-primary"
                : "border-line bg-surface hover:text-link",
            )
          }
        >
          {l.title}
        </NavLink>
      ))}
    </nav>
  );
}
