"use client";

import {
  startTransition,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { siteConfig } from "@/config/site";
import type { MotionLevel } from "@/config/motion";

export interface MotionPreferences {
  motionEnabled: boolean;
  motionLevel: MotionLevel;
  isRich: boolean;
  prefersReducedMotion: boolean;
  isPhone: boolean;
  isFinePointer: boolean;
}

const DEFAULT_PREFS: MotionPreferences = {
  motionEnabled: siteConfig.animations.enabled,
  motionLevel: siteConfig.animations.motionLevel,
  isRich: false,
  prefersReducedMotion: false,
  isPhone: false,
  isFinePointer: false,
};

let cachedPrefs: MotionPreferences = DEFAULT_PREFS;
const listeners = new Set<() => void>();
let initialized = false;

function computePrefs(): MotionPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  const lowEnd =
    Boolean(nav.connection?.saveData) ||
    (typeof nav.hardwareConcurrency === "number" &&
      nav.hardwareConcurrency > 0 &&
      nav.hardwareConcurrency < 4);

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isPhone = window.matchMedia("(max-width: 639px)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  const motionEnabled =
    siteConfig.animations.enabled && !prefersReducedMotion && !lowEnd;
  const motionLevel = siteConfig.animations.motionLevel;
  const isRich = motionEnabled && !isPhone && motionLevel === "rich";

  if (
    cachedPrefs.motionEnabled === motionEnabled &&
    cachedPrefs.motionLevel === motionLevel &&
    cachedPrefs.isRich === isRich &&
    cachedPrefs.prefersReducedMotion === prefersReducedMotion &&
    cachedPrefs.isPhone === isPhone &&
    cachedPrefs.isFinePointer === isFinePointer
  ) {
    return cachedPrefs;
  }

  return {
    motionEnabled,
    motionLevel,
    isRich,
    prefersReducedMotion,
    isPhone,
    isFinePointer,
  };
}

function ensureGlobalListeners() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const notify = () => {
    const next = computePrefs();
    if (next !== cachedPrefs) {
      cachedPrefs = next;
      startTransition(() => {
        listeners.forEach((cb) => cb());
      });
    }
  };

  // Defer past initial React hydration pass so SSR snapshot matches cleanly
  // and post-hydration responsive adjustments run non-blocking.
  if (typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(notify);
  } else {
    window.setTimeout(notify, 0);
  }

  window
    .matchMedia("(prefers-reduced-motion: reduce)")
    .addEventListener("change", notify);
  window.matchMedia("(max-width: 639px)").addEventListener("change", notify);
  window.matchMedia("(pointer: fine)").addEventListener("change", notify);
}

function subscribePrefs(cb: () => void) {
  ensureGlobalListeners();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getPrefsSnapshot(): MotionPreferences {
  ensureGlobalListeners();
  return cachedPrefs;
}

function getServerPrefsSnapshot(): MotionPreferences {
  return DEFAULT_PREFS;
}

export function useMotionPreferences(): MotionPreferences {
  return useSyncExternalStore(
    subscribePrefs,
    getPrefsSnapshot,
    getServerPrefsSnapshot
  );
}

// Shared IntersectionObserver pool keyed by threshold+rootMargin so
// dozens of cards/headings share one browser observer instance cleanly.
const observerPool = new Map<
  string,
  { observer: IntersectionObserver; callbacks: WeakMap<Element, () => void> }
>();

function observeOnce(
  el: Element,
  threshold: number,
  rootMargin: string,
  onEnter: () => void
): () => void {
  const key = `${threshold}|${rootMargin}`;
  let entry = observerPool.get(key);
  if (!entry) {
    const callbacks = new WeakMap<Element, () => void>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) {
            const cb = callbacks.get(item.target);
            observer.unobserve(item.target);
            callbacks.delete(item.target);
            if (cb) cb();
          }
        }
      },
      { threshold, rootMargin }
    );
    entry = { observer, callbacks };
    observerPool.set(key, entry);
  }
  entry.callbacks.set(el, onEnter);
  entry.observer.observe(el);

  return () => {
    entry?.callbacks.delete(el);
    entry?.observer.unobserve(el);
  };
}

/**
 * Triggers once when the observed element enters the viewport.
 */
export function useInViewOnce(options?: {
  threshold?: number;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionEnabled } = useMotionPreferences();
  const [hasEntered, setHasEntered] = useState(!siteConfig.animations.enabled);
  const threshold = options?.threshold ?? 0.12;
  const rootMargin = options?.rootMargin ?? "0px";

  useEffect(() => {
    if (!motionEnabled || hasEntered) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    return observeOnce(el, threshold, rootMargin, () => setHasEntered(true));
  }, [motionEnabled, hasEntered, threshold, rootMargin]);

  return { ref, inView: !motionEnabled || hasEntered, motionEnabled };
}
