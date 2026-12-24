"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/config/site";
import { LogoMark } from "./LogoMark";

export function Header() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);

  const [openPath, setOpenPath] = useState<string | null>(null);
  const [loadingRoute, setLoadingRoute] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;
  const isNavigating = loadingRoute !== null && loadingRoute !== pathname;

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

  // Safety clear if navigation completes or aborts quickly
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
      className="sticky top-0 z-50 w-full bg-[#F7F1E8]/95 backdrop-blur-xs border-b border-[#DDD0BC]"
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-6">
        {/* Logo & Company Name */}
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="inline-flex min-h-[44px] items-center gap-2.5 shrink-0 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21]"
        >
          <LogoMark />
          <span className="font-heading text-lg font-semibold text-[#2B1A12] tracking-tight">
            {siteConfig.name}
          </span>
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

        {/* Standout Contact Us CTA + Animated Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="hidden sm:block"
          >
            <Link
              href={siteConfig.contactCta.href}
              onClick={() => handleNavClick(siteConfig.contactCta.href)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#5C3A21] px-5 py-2.5 text-sm font-medium text-[#F7F1E8] hover:bg-[#462B17] transition-colors duration-200"
            >
              {siteConfig.contactCta.label}
            </Link>
          </motion.div>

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
              <motion.span
                animate={
                  mobileOpen
                    ? { rotate: 45, y: 7 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
                className="block h-[2px] w-full rounded-full bg-[#2B1A12] origin-center"
              />
              <motion.span
                animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.15, ease: "easeOut" }}
                className="block h-[2px] w-full rounded-full bg-[#2B1A12]"
              />
              <motion.span
                animate={
                  mobileOpen
                    ? { rotate: -45, y: -7 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
                className="block h-[2px] w-full rounded-full bg-[#2B1A12] origin-center"
              />
            </span>
          </button>
        </div>
      </div>

      {/* Thin Caramel Route Progress Line */}
      <AnimatePresence>
        {isNavigating && (
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 0.85, opacity: 1 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#A8692B] origin-left"
          />
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8 }
            }
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="lg:hidden border-t border-[#DDD0BC] bg-[#F7F1E8] px-6 py-5 shadow-[0_12px_24px_rgba(43,26,18,0.08)]"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col gap-3"
            >
              {siteConfig.navLinks.map((item, idx) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: -6 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, x: 0 }
                    }
                    transition={{
                      duration: 0.18,
                      delay: shouldReduceMotion ? 0 : idx * 0.06,
                      ease: "easeOut",
                    }}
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
                  </motion.div>
                );
              })}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.18,
                  delay: shouldReduceMotion
                    ? 0
                    : siteConfig.navLinks.length * 0.06,
                  ease: "easeOut",
                }}
              >
                <Link
                  href={siteConfig.contactCta.href}
                  onClick={() => handleNavClick(siteConfig.contactCta.href)}
                  className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#5C3A21] px-5 py-3 text-base font-semibold text-[#F7F1E8] hover:bg-[#462B17] active:scale-[0.97] transition-all"
                >
                  {siteConfig.contactCta.label}
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
