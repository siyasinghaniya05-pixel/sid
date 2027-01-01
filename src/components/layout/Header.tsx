"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useMotionPreferences } from "@/lib/motion";
import { BrandWordmark, LogoMark } from "./LogoMark";

const CommandPalette = dynamic(
  () =>
    import("@/components/ui/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

export function Header({ companyName = siteConfig.name }: { companyName?: string }) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  const [openPath, setOpenPath] = useState<string | null>(null);
  const [loadingRoute, setLoadingRoute] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolledRich, setScrolledRich] = useState(false);
  const { isRich, isPhone } = useMotionPreferences();
  const mobileOpen = openPath === pathname;
  const isNavigating = loadingRoute !== null && loadingRoute !== pathname;

  useEffect(() => {
    if (isPhone) return;
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (window.innerWidth < 1024) return;
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [isPhone]);

  useEffect(() => {
    if (!isRich) return;
    const onScroll = () => setScrolledRich(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isRich]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenPath(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!isNavigating) return;
    const t = window.setTimeout(() => setLoadingRoute(null), 1800);
    return () => window.clearTimeout(t);
  }, [isNavigating]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleNavClick = (href: string) => {
    if (href !== pathname) {
      setLoadingRoute(pathname);
    }
    setOpenPath(null);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full bg-[#F7F1E8]/98 md:bg-[#F7F1E8]/95 md:backdrop-blur-xs border-b border-[#DDD0BC]"
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 transition-[height] duration-200 ease-out ${
          isRich && scrolledRich ? "h-[60px]" : "h-[72px]"
        }`}
      >
        {/* Logo & Company Name */}
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="inline-flex min-h-[44px] items-center gap-2.5 shrink-0 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21]"
        >
          <LogoMark />
          <BrandWordmark name={companyName} animateOnFirstLoad />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {siteConfig.navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={() => handleNavClick(item.href)}
                aria-current={isActive ? "page" : undefined}
                className={`group relative inline-flex min-h-[44px] items-center text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#5C3A21]"
                    : "text-[#2B1A12]/85 hover:text-[#5C3A21]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-1.5 h-[2px] bg-[#A8692B] origin-left transition-transform duration-200 ease-out ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search (Ctrl/Cmd+K) + Standout Contact Us CTA + Animated Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search site (Ctrl+K)"
            title="Quick search (Ctrl+K)"
            className="hidden lg:inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-3 py-1.5 text-xs font-medium text-[#6B5848] hover:border-[#B9803F] hover:text-[#2B1A12] transition-colors cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[#5C3A21]" aria-hidden="true" />
            <span>Search</span>
            <kbd className="rounded bg-[#EDE3D3] px-1.5 py-0.5 text-[10px] font-semibold text-[#5C3A21]">
              Ctrl K
            </kbd>
          </button>

          <Link
            href={siteConfig.contactCta.href}
            prefetch={false}
            onClick={() => handleNavClick(siteConfig.contactCta.href)}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#5C3A21] px-5 py-2.5 text-sm font-medium text-[#F7F1E8] hover:bg-[#462B17] hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
          >
            {siteConfig.contactCta.label}
          </Link>

          <button
            type="button"
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex lg:hidden items-center justify-center w-11 h-11 rounded-[4px] border border-[#DDD0BC] text-[#2B1A12] hover:bg-[#EDE3D3] active:scale-[0.97] transition-all cursor-pointer"
          >
            <span className="relative flex h-4 w-5 flex-col justify-between">
              <span
                className={`block h-[2px] w-full rounded-full bg-[#2B1A12] origin-center transition-transform duration-200 ease-out ${
                  mobileOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[2px] w-full rounded-full bg-[#2B1A12] transition-opacity duration-150 ${
                  mobileOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-[2px] w-full rounded-full bg-[#2B1A12] origin-center transition-transform duration-200 ease-out ${
                  mobileOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Thin Caramel Route Progress Line */}
      {isNavigating && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#A8692B]"
        />
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="word-enter lg:hidden border-t border-[#DDD0BC] bg-[#F7F1E8] px-6 py-5 shadow-[0_12px_24px_rgba(43,26,18,0.08)]"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {siteConfig.navLinks.map((item, idx) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

              return (
                <div
                  key={item.href}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="hero-reveal"
                >
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleNavClick(item.href)}
                    className={`flex min-h-[44px] items-center text-base font-semibold transition-colors ${
                      isActive
                        ? "text-[#5C3A21]"
                        : "text-[#2B1A12]/85 hover:text-[#5C3A21]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </div>
              );
            })}

            <Link
              href={siteConfig.contactCta.href}
              onClick={() => handleNavClick(siteConfig.contactCta.href)}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#5C3A21] px-5 py-3 text-base font-semibold text-[#F7F1E8] hover:bg-[#462B17] active:scale-[0.97] transition-all"
            >
              {siteConfig.contactCta.label}
            </Link>
          </nav>
        </div>
      )}
      {paletteOpen && (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
        />
      )}
    </header>
  );
}
