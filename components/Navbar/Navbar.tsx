"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { ChevronDownIcon, MenuIcon } from "@/components/icons";
import { PRIMARY_NAV, NAV_ICONS } from "@/components/Navbar/navConfig";
import { ProgramsMegaMenu } from "@/components/Navbar/ProgramsMegaMenu";
import { UniversitiesMegaMenu } from "@/components/Navbar/UniversitiesMegaMenu";
import { useExploreProgramNav } from "@/components/Navbar/useExploreProgramNav";
import { MobileDrawer } from "@/components/Navbar/MobileDrawer";
import {
  MobileSearchButton,
  MobileSearchPanel,
  SearchOverlay,
} from "@/components/Search/SearchOverlay";
import { useAuth } from "@/components/auth/AuthProvider";

export function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-nav-root]")) {
        setOpenMenu(null);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const { courses: programCourses } = useExploreProgramNav(
    PRIMARY_NAV.find((item) => item.label === "Explore Programs")?.children ?? [],
  );

  const isActive = (href: string) => {
    if (!href || href === "#") return false;
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  };

  const megaMenus = new Set(["Explore Programs", "Top Universities", "Explore Universities"]);

  return (
    <header data-nav-root className="site-header sticky top-0 z-50">
      {openMenu && megaMenus.has(openMenu) ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[#3B0764]/15 backdrop-blur-[2px]"
          onClick={() => setOpenMenu(null)}
        />
      ) : null}
      <div
        className={`site-header-bar relative z-50 mx-auto flex h-[64px] max-w-[1400px] items-center gap-2 px-3 sm:h-[72px] sm:gap-3 sm:px-4 lg:h-[78px] lg:gap-4 lg:px-6 ${scrolled ? "is-scrolled" : ""}`}
        style={scrolled ? { borderBottom: "1.5px solid #f0eaf6" } : undefined}
      >
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <Logo className="shrink-0" preload />
            {/* <button
              type="button"
              className="nav-icon-btn hidden lg:inline-flex"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="site-menu"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon className="h-5 w-5" />
            </button> */}
        </div>

        <nav className="hidden min-w-0 flex-1 justify-center lg:flex" aria-label="Primary">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = NAV_ICONS[item.label];
              const icon = Icon ? <Icon className="h-4 w-4" /> : null;
              const active = isActive(item.href);

              return item.children ? (
                <li key={item.label}>
                  <button
                    type="button"
                    className={`nav-link ${openMenu === item.label || active ? "is-active" : ""}`}
                    aria-expanded={openMenu === item.label}
                    aria-haspopup="dialog"
                    onClick={() =>
                      setOpenMenu((current) => (current === item.label ? null : item.label))
                    }
                  >
                    {icon}
                    {item.label}
                    <ChevronDownIcon
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${openMenu === item.label ? "rotate-180" : ""}`}
                    />
                  </button>
                </li>
              ) : (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`nav-link ${active ? "is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
          {loading ? (
            <span
              className="hidden h-9 w-[88px] animate-pulse rounded-full sm:inline-flex"
              style={{ background: "linear-gradient(90deg,#f3e8ff,#fce7f3)" }}
              aria-hidden
            />
          ) : user ? (
            <span
              className="hidden max-w-[180px] truncate rounded-full px-4 py-2 text-[13px] font-semibold text-[#7E22CE] sm:inline-flex"
              style={{ background: "linear-gradient(90deg,#f3e8ff,#fce7f3)" }}
            >
              {user.name || user.email}
            </span>
          ) : (
            <>
              <Link
                href="/signin"
                className="hidden h-9 items-center rounded-full border border-[#C084FC] px-4 text-[13px] font-semibold text-[#7E22CE] transition hover:bg-[#F3E8FF] hover:border-[#9333EA] sm:inline-flex"
              >
                Login
              </Link>
              <Link href="/signin" className="nav-signin hidden sm:inline-flex">
                Register
              </Link>
            </>
          )}

          <div className="hidden lg:block">
            <SearchOverlay />
          </div>
          <MobileSearchButton onOpen={() => setMobileSearchOpen(true)} />

          {/* <button
            type="button"
            className="nav-icon-btn lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="site-menu"
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon className="h-5 w-5" />
          </button> */}
        </div>
      </div>

      {openMenu === "Explore Programs" ? (
        <ProgramsMegaMenu courses={programCourses} onClose={() => setOpenMenu(null)} />
      ) : null}
      {openMenu === "Top Universities" ? (
        <UniversitiesMegaMenu
          title="Discover Top Universities"
          topRated
          onClose={() => setOpenMenu(null)}
        />
      ) : null}
      {openMenu === "Explore Universities" ? (
        <UniversitiesMegaMenu
          title="Discover Universities"
          onClose={() => setOpenMenu(null)}
        />
      ) : null}

      <div id="site-menu">
        <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      </div>
      <MobileSearchPanel
        open={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
      />
    </header>
  );
}
