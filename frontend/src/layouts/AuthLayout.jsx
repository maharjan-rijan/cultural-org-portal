import { Link, Outlet } from "react-router-dom";
import { siteConfig } from "@/config/site";
import Logo from "@/components/layout/Logo";
import MountainBackdrop from "@/components/common/MountainBackdrop";
import Icon from "@/components/ui/Icon";

const perks = [
  "Apply for membership online",
  "Get your digital member card with QR code",
  "Register for events and receive notices",
];

/** Split screen: brand panel on large screens, form on every screen. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col overflow-hidden bg-band text-on-band lg:flex">
        <div className="relative z-10 p-8">
          <Link to="/" className="flex items-center gap-3">
            <Logo light />
            <span className="max-w-[420px] text-balance font-head text-lg font-bold leading-snug">
              {siteConfig.name}
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-center gap-6 px-12 pb-48">
          <p className="font-deva text-2xl font-bold text-band-accent">
            हाम्रो भाषा, हाम्रो संस्कृति, हाम्रो पहिचान
          </p>
          <h2 className="font-head text-[44px] font-bold leading-[1.1]">
            Welcome to our community.
          </h2>
          <ul className="flex flex-col gap-3 text-lg">
            {perks.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-band-accent" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <MountainBackdrop />
      </aside>

      {/* Form side */}
      <div className="flex min-w-0 flex-col bg-bg">
        <div className="flex items-center justify-between px-4 py-3 sm:px-8">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2.5 lg:invisible"
          >
            <Logo size={36} />
            <span className="max-w-[260px] text-balance font-head text-base font-bold leading-snug sm:max-w-[360px]">
              {siteConfig.name}
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-link"
          >
            <Icon
              name="arrowRight"
              size={16}
              className="rotate-180"
              strokeWidth={2}
            />
            Back to site
          </Link>
        </div>

        <div className="flex flex-1 items-start justify-center px-[clamp(16px,4vw,32px)] pb-12 pt-4 sm:items-center">
          <div className="w-full max-w-[480px] rounded-3xl border border-line bg-surface p-[clamp(24px,5vw,40px)] shadow-sm">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
