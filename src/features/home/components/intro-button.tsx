"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { showIntro } from "./intro-splash";

/**
 * Reopens the home page's intro image: in place on the home page, or by
 * going home from anywhere else.
 */
export function IntroButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <button
      type="button"
      // The intro's "Shop the collection" lines up on this (intro-splash.tsx).
      data-world-button
      className={className}
      onClick={() => {
        showIntro();
        if (pathname !== "/") router.push("/");
      }}
    >
      {children}
    </button>
  );
}
