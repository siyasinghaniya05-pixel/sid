"use client";

import { useEffect, useState, type ReactNode } from "react";

let hasCompletedInitialRender = false;

export default function Template({ children }: { children: ReactNode }) {
  const [animateEntry] = useState(() => hasCompletedInitialRender);

  useEffect(() => {
    hasCompletedInitialRender = true;
  }, []);

  return <div className={animateEntry ? "page-enter" : undefined}>{children}</div>;
}
