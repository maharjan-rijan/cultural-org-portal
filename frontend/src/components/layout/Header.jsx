import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { navItems, siteConfig } from "@/config/site";
import { cx } from "@/utils/cx";
import Container from "@/components/common/Container";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import emblem from "@/assets/image/organization_emblem.png";
import { useJoinLink } from "@/hooks/useJoinLink";
import headerBg from "@/assets/image/header-bg.webp";
import headerBgSmall from "@/assets/image/header-bg-sm.webp";

const linkCls = (active) =>
  cx(
    "flex min-h-11 items-center gap-1 border-b-[3px] px-2.5 text-[15px] font-semibold whitespace-nowrap hover:text-link",
    active ? "border-accent text-link" : "border-transparent",
  );

// Labels for keys the translation files may not have yet.
const FALLBACK = {
  events: "Events",
  donate: "Donate",
  executiveForm: "Executive application",
};
const label = (t, path, key) =>
  t(`${path}${key}`, { defaultValue: FALLBACK[key] });

/** The members menu shows the form this visitor may use (see useJoinLink): general form, executive form or none. */
function useNavItems() {
  const join = useJoinLink();
  return navItems.map((item) => {
    if (!item.children) return item;
    const children = item.children.flatMap((c) => {
      if (c.key !== "membershipForm") return [c];
      return join ? [{ key: join.key, to: join.to }] : [];
    });
    return { ...item, children };
  });
}

/** Desktop dropdown (Headless UI Menu: keyboard + screen-reader friendly). */
function NavDropdown({ item, t }) {
  const { pathname } = useLocation();
  return (
    <Menu as="div" className="relative">
      <MenuButton className={linkCls(pathname.startsWith(item.to))}>
        {label(t, "nav.", item.key)}
        <Icon name="chevronDown" size={16} strokeWidth={2.5} />
      </MenuButton>
      <MenuItems
        anchor="bottom start"
        className="z-50 min-w-60 rounded-2xl border border-line bg-surface py-2 shadow-xl [--anchor-gap:4px] focus:outline-none"
      >
        {item.children.map((c) => (
          <MenuItem key={c.key}>
            <Link
              to={c.to}
              className="flex min-h-11 items-center px-5 font-semibold data-focus:bg-soft data-focus:text-link"
            >
              {label(t, "nav.sub.", c.key)}
            </Link>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}

export default function Header() {
  const { t } = useTranslation();
  const join = useJoinLink();
  const items = useNavItems();

  return (
    <Disclosure as="div" className="contents">
      {({ open, close }) => (
        <>
          {/* Secondary header (masthead) with sunset photo background */}
          <header className="relative isolate overflow-hidden border-b border-line bg-[#2a0f5c]">
            <picture>
              <source media="(min-width: 768px)" srcSet={headerBg} />
              <img
                src={headerBgSmall}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_65%]"
              />
            </picture>
            {/* Dark veil keeps white text readable on the bright sunset */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-linear-to-b from-black/60 via-black/30 to-black/10"
            />

            <Container className="grid items-center gap-4 py-4 text-white lg:grid-cols-[170px_1fr_170px] lg:py-7">
              <Link
                to="/"
                className="flex items-center gap-3 lg:justify-self-start"
              >
                <img
                  src={emblem}
                  alt={siteConfig.name}
                  width={96}
                  height={96}
                  loading="eager"
                  className="h-14 w-14 drop-shadow-lg lg:h-24 lg:w-24"
                />
                <span className="flex flex-col leading-tight lg:hidden">
                  <span className="font-head text-lg font-bold drop-shadow">
                    {siteConfig.name}
                  </span>
                  <span className="text-[11px] uppercase tracking-[.08em] text-white/85">
                    {siteConfig.tagline}
                  </span>
                </span>
              </Link>

              <div className="hidden flex-col items-center gap-1.5 text-center lg:flex">
                <span className="rounded-full border border-white/40 bg-white/15 px-6 py-1 text-sm font-bold backdrop-blur">
                  {siteConfig.tagline}
                </span>
                <p className="max-w-[640px] font-deva text-[15px] font-semibold leading-snug text-white/95 drop-shadow">
                  {siteConfig.motto}
                </p>
                <p className="font-ranjana text-[clamp(38px,4.8vw,60px)] leading-tight text-red-500 drop-shadow-[0_2px_6px_rgba(0,0,0,.55)]">
                  {siteConfig.nameNative}
                </p>
                <p className="font-head text-xl font-bold uppercase tracking-[.2em] drop-shadow">
                  {siteConfig.name}
                </p>
                <p className="text-sm text-white/90 drop-shadow">
                  {siteConfig.subtitle}
                </p>
              </div>

              <div className="hidden lg:flex lg:justify-self-end">
                <img
                  src={emblem}
                  alt=""
                  aria-hidden="true"
                  width={96}
                  height={96}
                  loading="eager"
                  className="h-24 w-24 drop-shadow-lg"
                />
              </div>
            </Container>
          </header>

          {/* Sticky nav bar: stays fixed at the top while scrolling */}
          <div className="sticky top-0 z-40 border-b border-line bg-surface shadow-sm">
            <Container className="flex items-center justify-between py-1">
              <span className="font-head text-lg font-bold lg:hidden">
                {t("nav.menu")}
              </span>

              <nav
                aria-label="Main"
                className="hidden flex-1 items-center justify-center gap-1 lg:flex"
              >
                {items.map((item) =>
                  item.children ? (
                    <NavDropdown key={item.key} item={item} t={t} />
                  ) : (
                    <NavLink
                      key={item.key}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) => linkCls(isActive)}
                    >
                      {label(t, "nav.", item.key)}
                    </NavLink>
                  ),
                )}
                {join && (
                  <Button to={join.to} size="md" className="ml-2">
                    {join.kind === "general" ? t("nav.join") : join.short}
                  </Button>
                )}
              </nav>

              <DisclosureButton
                aria-label={t("nav.menu")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line lg:hidden"
              >
                <Icon name={open ? "close" : "menu"} />
              </DisclosureButton>
            </Container>

            {/* Mobile panel */}
            <DisclosurePanel
              as="nav"
              aria-label="Mobile"
              className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line lg:hidden"
            >
              <Container className="flex flex-col py-2">
                {items.map((item) =>
                  item.children ? (
                    <Disclosure
                      key={item.key}
                      as="div"
                      className="border-b border-line"
                    >
                      <DisclosureButton className="group flex min-h-12 w-full items-center justify-between font-semibold">
                        {label(t, "nav.", item.key)}
                        <Icon
                          name="chevronDown"
                          size={18}
                          className="transition group-data-open:rotate-180"
                        />
                      </DisclosureButton>
                      <DisclosurePanel className="flex flex-col pb-2 pl-4">
                        {item.children.map((c) => (
                          <NavLink
                            key={c.key}
                            to={c.to}
                            onClick={() => close()}
                            className={({ isActive }) =>
                              cx(
                                "flex min-h-11 items-center text-[15px]",
                                isActive && "font-bold text-link",
                              )
                            }
                          >
                            {label(t, "nav.sub.", c.key)}
                          </NavLink>
                        ))}
                      </DisclosurePanel>
                    </Disclosure>
                  ) : (
                    <NavLink
                      key={item.key}
                      to={item.to}
                      end={item.end}
                      onClick={() => close()}
                      className={({ isActive }) =>
                        cx(
                          "flex min-h-12 items-center border-b border-line font-semibold",
                          isActive && "text-link",
                        )
                      }
                    >
                      {label(t, "nav.", item.key)}
                    </NavLink>
                  ),
                )}
                {join && (
                  <Button to={join.to} size="md" className="my-3">
                    {join.kind === "general" ? t("nav.join") : join.short}
                  </Button>
                )}
              </Container>
            </DisclosurePanel>
          </div>
        </>
      )}
    </Disclosure>
  );
}
