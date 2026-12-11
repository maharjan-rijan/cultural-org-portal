import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/store/AuthContext";
import { can, roleLabel } from "@/config/permissions";
import { adminNav, memberNav } from "@/features/dashboard/navConfig";
import { siteConfig } from "@/config/site";
import { cx } from "@/utils/cx";
import Logo from "@/components/layout/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import DashIcon from "@/components/dashboard/DashIcon";
import Avatar from "@/components/common/Avatar";

function SideNav({ items, onNavigate }) {
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1 p-3">
      {items.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end={i.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cx(
              "flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold",
              isActive ? "bg-primary text-on-primary" : "hover:bg-soft",
            )
          }
        >
          <DashIcon name={i.icon} />
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}

const Brand = () => (
  <Link
    to="/"
    className="flex min-h-14 items-center gap-3 border-b border-line px-4"
  >
    <Logo size={36} />
    <span className="font-head text-lg font-bold leading-tight">
      {siteConfig.name}
    </span>
  </Link>
);

/** area: 'admin' | 'member'. Sidebar on desktop, drawer on phones. */
export default function DashboardLayout({ area }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const items = (area === "admin" ? adminNav : memberNav).filter((i) =>
    can(user, i.permission),
  );

  const logout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface lg:flex">
        <Brand />
        <div className="flex-1 overflow-y-auto">
          <SideNav items={items} />
        </div>
        {area === "admin" && can(user, "member.access") && (
          <Link
            to="/member"
            className="m-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold hover:bg-soft"
          >
            <DashIcon name="card" size={18} />
            My member area
          </Link>
        )}
      </aside>

      {/* Mobile drawer */}
      <Dialog
        open={drawer}
        onClose={setDrawer}
        className="relative z-40 lg:hidden"
      >
        <DialogBackdrop className="fixed inset-0 bg-black/50" />
        <DialogPanel className="fixed inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-line pr-2">
            <Brand />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawer(false)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center"
            >
              <DashIcon name="close" />
            </button>
          </div>
          <SideNav items={items} onNavigate={() => setDrawer(false)} />
        </DialogPanel>
      </Dialog>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawer(true)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center lg:hidden"
          >
            <DashIcon name="menu" />
          </button>
          <p className="hidden text-sm text-muted lg:block">
            {area === "admin" ? "Administration" : "Member area"}
          </p>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle className="text-ink" />
            <Menu as="div" className="relative">
              <MenuButton className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3 font-semibold">
                <Avatar src={user?.avatar_url} name={user?.name} size={28} />
                <span className="hidden max-w-[140px] truncate sm:block">
                  {user?.name}
                </span>
                <DashIcon name="chevronDown" size={16} />
              </MenuButton>
              <MenuItems
                anchor="bottom end"
                className="z-50 w-60 rounded-2xl border border-line bg-surface py-2 shadow-xl [--anchor-gap:6px] focus:outline-none"
              >
                <div className="flex items-center gap-3 border-b border-line px-4 pb-3">
                  <Avatar src={user?.avatar_url} name={user?.name} size={40} />
                  <div className="min-w-0">
                    <p translate="no" className="truncate font-semibold">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {roleLabel(user)}
                    </p>
                  </div>
                </div>
                <MenuItem>
                  <Link
                    to="/member/profile"
                    className="flex min-h-11 items-center gap-2 px-4 data-focus:bg-soft"
                  >
                    <DashIcon name="user" size={18} />
                    My profile
                  </Link>
                </MenuItem>
                <MenuItem>
                  <Link
                    to="/"
                    className="flex min-h-11 items-center gap-2 px-4 data-focus:bg-soft"
                  >
                    <DashIcon name="home" size={18} />
                    Public site
                  </Link>
                </MenuItem>
                <MenuItem>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex min-h-11 w-full items-center gap-2 px-4 text-left data-focus:bg-soft"
                  >
                    <DashIcon name="logout" size={18} />
                    Sign out
                  </button>
                </MenuItem>
              </MenuItems>
            </Menu>
          </div>
        </header>

        <main id="main" className="flex-1 p-[clamp(16px,3vw,32px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
