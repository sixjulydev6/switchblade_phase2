"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import introImage from "@/assets/images/intro-splash.png";
import { cn } from "@/lib/utils";

/*
 * Cleared on every full page load; set once the intro is dismissed, so
 * client-side navigation back to the home page (e.g. the logo) skips it.
 */
let dismissed = false;

const SHOW_EVENT = "switchblade:show-intro";

/*
 * The image's own Collaborate button, in image pixels (intro-splash.png is
 * 2576 wide): "Shop the collection" takes its height and vertical centre.
 */
const IMAGE_WIDTH = 2576;
const COLLABORATE_TOP = 21;
const COLLABORATE_HEIGHT = 64;

/**
 * Brings the intro back (the header's "Switchblade World" button). On the
 * home page it fades in over the shop; elsewhere, call it before navigating
 * home and the intro opens there.
 */
export function showIntro() {
  dismissed = false;
  window.dispatchEvent(new Event(SHOW_EVENT));
}

/**
 * Full-screen intro shown on every load of the home page: the brand image,
 * full width, with "Shop the collection" placed in its top bar just left of
 * the image's own Collaborate button. Clicking it fades the intro away and
 * reveals the shop.
 */
export function IntroSplash() {
  const [state, setState] = useState<"open" | "leaving" | "gone">(() =>
    dismissed ? "gone" : "open",
  );
  // Reopened over the shop: fades in, unlike the first load, which shows at once.
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const show = () => {
      setReopened(true);
      setState("open");
    };
    window.addEventListener(SHOW_EVENT, show);
    return () => window.removeEventListener(SHOW_EVENT, show);
  }, []);

  useEffect(() => {
    if (state !== "leaving") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(() => setState("gone"), reduced ? 0 : 700);
    return () => window.clearTimeout(timer);
  }, [state]);

  /*
   * From md up, the button sits on the header's "Switchblade World" button
   * (same left edge and width), so closing or reopening the intro swaps one
   * for the other in place; its height and top match the image's Collaborate
   * button beside it, which scales with the image. Written to the DOM directly: it follows the
   * header's layout, not React state.
   */
  const buttonRef = useRef<HTMLButtonElement>(null);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const button = buttonRef.current;
    const imageBox = imageBoxRef.current;
    const target = document.querySelector<HTMLElement>("[data-world-button]");
    if (!button || !imageBox || !target) return;
    const place = () => {
      const rect = target.getBoundingClientRect();
      const visible = rect.width > 0 && window.innerWidth >= 768;
      if (!visible) {
        button.style.cssText = "";
        delete button.dataset.placed;
        return;
      }
      const image = imageBox.getBoundingClientRect();
      const scale = image.width / IMAGE_WIDTH;
      Object.assign(button.style, {
        top: `${image.top + COLLABORATE_TOP * scale}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${COLLABORATE_HEIGHT * scale}px`,
      });
      button.dataset.placed = "";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(target);
    observer.observe(imageBox);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [state]);

  if (state === "gone") return null;

  return (
    <div
      // Locks page scrolling while the intro is up (globals.css).
      data-intro-open={state === "open" ? "" : undefined}
      className={cn(
        "fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-white transition-opacity duration-700 ease-out motion-reduce:transition-none",
        reopened && "starting:opacity-0",
        state === "leaving" && "pointer-events-none opacity-0",
      )}
    >
      <div ref={imageBoxRef} className="relative">
        <Image
          src={introImage}
          alt="Switchblade: Anything but everything"
          loading="eager"
          sizes="100vw"
          className="h-auto w-full"
        />
        <button
          ref={buttonRef}
          type="button"
          onClick={() => {
            dismissed = true;
            setState("leaving");
          }}
          autoFocus
          className={cn(
            // Transparent outline button, as "See the standard" on the brand site.
            "flex cursor-pointer items-center border-[1.5px] bg-transparent font-medium whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            // Phones: the image is too small to sit on, so it goes below it,
            // on white: black outline.
            "mx-auto mt-8 h-12 gap-4 rounded-[10px] border-black px-5 text-[15px] text-black hover:bg-black hover:text-white focus-visible:outline-black",
            // On the image's blue top bar: white outline, filling white on
            // hover. Same type, left edge and width as the header's
            // "Switchblade World", the Collaborate button's height (above);
            // hidden until placed.
            "md:invisible md:fixed md:m-0 md:justify-between md:gap-3 md:rounded-[5px] md:border-white md:pr-3 md:pl-4 md:text-body-4 md:font-semibold md:tracking-[0.1em] md:text-white md:hover:bg-white md:hover:text-black md:focus-visible:outline-white md:data-placed:visible",
          )}
        >
          Shop the collection
          <svg
            viewBox="0 0 16 16"
            aria-hidden
            className="size-4 shrink-0 md:size-3.5"
          >
            <path
              d="M1.5 8h12M9 3.5 13.5 8 9 12.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
