import { siteConfig } from "@/config/site";
import { ROLE_LABELS, STAFF_ROLES } from "@/config/permissions";
import { cx } from "@/utils/cx";
import Logo from "@/components/layout/Logo";
import Button from "@/components/ui/Button";

const fmt = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

// Card size is 3.35 x 2.13 in. On screen it is enlarged on wider screens; when printing it is exactly 3.35 x 2.13 in,
// and the printed page is the card (choose "Save as PDF", scale 100%).
const css = `
#id-card{width:3.35in;height:2.13in;zoom:1}
@media (min-width:640px){#id-card{zoom:1.35}}
@media print{
  @page{size:3.35in 2.13in;margin:0}
  body *{visibility:hidden}
  #id-card,#id-card *{visibility:visible}
  #id-card{position:fixed;left:0;top:0;zoom:1;box-shadow:none;border-radius:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;

function Field({ label, children, className }) {
  return (
    <div className={cx("min-w-0", className)}>
      <dt className="text-[6.5px] font-bold uppercase leading-none tracking-wide text-muted">
        {label}
      </dt>
      <dd className="truncate text-[9.5px] font-semibold leading-tight">
        {children}
      </dd>
    </div>
  );
}

/**
 * ONE position is printed on the ID card: the member's current appointed position (the API only sends the newest),
 * otherwise the office role, otherwise General Member. A new position replaces the old one.
 */
export function cardPosition(user) {
  const current = (user.positions ?? [])[0]
  if (current) return current.label;
  const role = (user.roles ?? []).find((r) => STAFF_ROLES.includes(r));
  return role ? (ROLE_LABELS[role] ?? role) : "General Member";
}

/** Membership ID card (3.35 x 2.13 in) for any signed-in person who has a membership ID. user comes from /me. */
export default function MembershipCard({ user, showPrint = true }) {
  const expired = user.membership === "expired";
  const a = user.address ?? {};
  const place =
    [a.municipality, a.district].filter(Boolean).join(", ") || a.address || "-";

  return (
    <div className="flex max-w-full flex-col items-start gap-3">
      <style>{css}</style>
      <article
        id="id-card"
        aria-label="Membership ID card"
        className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-md"
      >
        {/* Logo and organization name */}
        <header className="flex h-[34px] shrink-0 items-center gap-2 bg-band px-2 text-on-band">
          <Logo size={26} light />
          <div className="min-w-0">
            <p className="line-clamp-2 text-balance font-head text-[8.5px] font-bold leading-[1.15]">
              {siteConfig.name}
            </p>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-between px-2 py-1.5">
          <div className="flex gap-2">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt=""
                style={{ width: 60, height: 70 }}
                className="shrink-0 rounded border border-line object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                style={{ width: 60, height: 70 }}
                className="inline-flex shrink-0 items-center justify-center rounded bg-primary font-head text-2xl font-bold text-on-primary"
              >
                {(user.name?.trim()[0] ?? "?").toUpperCase()}
              </span>
            )}

            <dl className="grid w-full gap-1 border-line pt-2.5">
              <div className="min-w-0">
                <dt className="sr-only">Name</dt>
                <dd
                  translate="no"
                  className="truncate font-head text-[12px] font-bold leading-tight"
                >
                  {user.name}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-1 mt-3">
                <Field label="Membership no.">{user.member_no}</Field>
                <Field label="Position">
                  <span translate="no">{cardPosition(user)}</span>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-1 mt-3">
                <Field label="Date of birth">{fmt(user.date_of_birth)}</Field>
                <Field label="Phone">
                  <span translate="no">{user.phone ?? "-"}</span>
                </Field>
              </div>
            </dl>
          </div>
        </div>

        {/* Validity: one year */}
        <footer className="flex h-[26px] shrink-0 items-center justify-between gap-2 border-t border-line bg-soft px-2">
          <dl className="flex gap-4">
            <Field label="Valid from">{fmt(user.member_since)}</Field>
            <Field label="Expires on">{fmt(user.membership_expires_at)}</Field>
          </dl>
          <span
            className={cx(
              "inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[8px] font-bold",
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

      <div className="flex flex-wrap items-center gap-3">
        {showPrint && (
          <Button size="md" variant="outline" onClick={() => window.print()}>
            Print card
          </Button>
        )}
        {expired && (
          <p role="status" className="text-sm font-semibold text-link">
            Your membership expired. Ask your branch admin to renew it.
          </p>
        )}
      </div>
    </div>
  );
}
