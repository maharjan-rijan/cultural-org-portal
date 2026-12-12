import { Link } from "react-router-dom";
import { siteConfig } from "@/config/site";
import { cx } from "@/utils/cx";
import Logo from "@/components/layout/Logo";
import { cardPosition } from "@/features/membership/MembershipCard";

const fmt = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

function Row({ label, children }) {
  return (
    <div className="min-w-0 text-center">
      <dt className="text-[6.5px] font-bold uppercase leading-none tracking-wide text-muted">
        {label}
      </dt>
      <dd className="truncate text-[10px] font-semibold leading-tight">
        {children}
      </dd>
    </div>
  );
}

/**
 * Portrait ID card (2.13 x 3.35 in) for the overview page. The whole card is a link to the Membership page.
 */
export default function MembershipCardPortrait({ user, to = "/member" }) {
  const expired = user.membership === "expired";

  return (
    <Link
      to={to}
      aria-label="Open my membership page"
      title="Open my membership page"
      className="block w-fit rounded-xl transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <article
        style={{ width: "2.13in", height: "3.35in", zoom: 1.2 }}
        className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-md"
      >
        {/* Logo and organization name */}
        <header className="flex shrink-0 items-center gap-1 bg-band px-2 py-2 text-center text-on-band">
          <Logo size={34} light />
          <p className="line-clamp-3 text-balance font-head text-[8px] font-bold leading-[1.2]">
            {siteConfig.name}
          </p>
        </header>

        <div className="flex min-h-0 flex-1 flex-col items-center gap-1.5 px-2 py-2">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt=""
              style={{ width: 62, height: 78 }}
              className="shrink-0 rounded border border-line object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              style={{ width: 62, height: 78 }}
              className="inline-flex shrink-0 items-center justify-center rounded bg-primary font-head text-3xl font-bold text-on-primary"
            >
              {(user.name?.trim()[0] ?? "?").toUpperCase()}
            </span>
          )}

          <p
            translate="no"
            className="w-full truncate text-center font-head text-[20px] font-bold leading-tight"
          >
            {user.name}
          </p>

          <dl className="grid w-full gap-1 border-t border-line pt-2.5">
            <div className="grid grid-cols-2 gap-1 mt-3">
              <Row label="Membership no.">{user.member_no}</Row>
              <Row label="Position">
                <span translate="no">{cardPosition(user)}</span>
              </Row>
            </div>
            <div className="grid grid-cols-2 gap-1 mt-3">
              <Row label="Date of birth">{fmt(user.date_of_birth)}</Row>
              <Row label="Phone">
                <span translate="no">{user.phone ?? "-"}</span>
              </Row>
            </div>
          </dl>
        </div>

        {/* Validity and status */}
        <footer className="flex shrink-0 items-center justify-between gap-1 border-t border-line bg-soft px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-[6.5px] font-bold uppercase leading-none tracking-wide text-muted">
              Valid until
            </p>
            <p className="truncate text-[10px] font-semibold leading-tight">
              {fmt(user.membership_expires_at)}
            </p>
          </div>
          <span
            className={cx(
              "inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-px text-[8px] font-bold",
              expired ? "border-primary text-link" : "border-line",
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                "h-1.5 w-1.5 rounded-full",
                expired ? "bg-primary" : "bg-emerald-500",
              )}
            />
            {expired ? "Expired" : "Valid"}
          </span>
        </footer>
      </article>
    </Link>
  );
}
