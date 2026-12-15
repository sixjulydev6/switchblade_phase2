import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { HeaderCurrency } from "@/features/currency/components/header-currency";
import { IntroButton } from "@/features/home/components/intro-button";
import { HeaderSearch } from "@/features/search/components/header-search";
import { cn } from "@/lib/utils";
import { HeaderScrolled } from "./header-scrolled";
import { MobileNavMenu } from "./mobile-nav-menu";
import { NavMenu } from "./nav-menu";
import { headerAssets, type HeaderTone } from "./site-header-assets";

const navLink =
  "text-body-4 tracking-[0.1em] uppercase transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

const worldButton =
  "hidden h-9 cursor-pointer items-center gap-3 rounded-[5px] bg-primary pr-1 pl-4 text-body-4 font-semibold tracking-[0.1em] text-white uppercase transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:flex";

/** The logo's four-point star, in the current text colour. */
function StarMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 15.9018 24.1393"
      aria-hidden
      className={className}
      fill="currentColor"
    >
      <path d="M10.0499 7.11762L8.07771 0.0958382C8.0418 -0.0319461 7.86075 -0.0319461 7.82483 0.0958382L5.85261 7.11762C5.83428 7.18237 5.78419 7.23343 5.71945 7.25249L0.0940058 8.91637C-0.0313353 8.95351 -0.0313353 9.13114 0.0940058 9.16828L5.69526 10.8251C5.76807 10.8466 5.82207 10.9084 5.8333 10.9834L7.82117 24.0277C7.84389 24.1765 8.05817 24.1765 8.08089 24.0277L10.0688 10.9834C10.0802 10.9084 10.134 10.8466 10.2068 10.8251L15.8078 9.16828C15.9332 9.13114 15.9332 8.95351 15.8078 8.91637L10.1826 7.25249C10.1181 7.23343 10.0678 7.18237 10.0495 7.11762H10.0499Z" />
    </svg>
  );
}

const iconButton =
  "flex items-center justify-center transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

type SiteHeaderProps = {
  /** "white" (Figma "Default") sits on dark backgrounds, "black" on light ones. */
  tone?: HeaderTone;
  className?: string;
  /** Home-only mobile header shown in the approved mobile reference. */
  mobileHome?: boolean;
};

/**
 * A header graphic in the header's tone. The white header turns black on
 * white while search is open, so it also carries the black variant, which
 * stays `display: none` (and, being lazy, undownloaded) until then.
 */
function ToneImage({
  tone,
  asset,
  ...props
}: {
  tone: HeaderTone;
  asset: keyof (typeof headerAssets)["white"];
} & Omit<React.ComponentProps<typeof Image>, "src" | "alt">) {
  const image = <Image src={headerAssets[tone][asset]} alt="" {...props} />;
  if (tone === "black") return image;
  return (
    <>
      <Image
        src={headerAssets.white[asset]}
        alt=""
        {...props}
        className={cn(
          props.className,
          "group-has-[[data-header-panel-open]]/header:hidden",
        )}
      />
      <Image
        src={headerAssets.black[asset]}
        alt=""
        {...props}
        className={cn(
          props.className,
          "hidden group-has-[[data-header-panel-open]]/header:block",
        )}
      />
    </>
  );
}

export function SiteHeader({
  tone = "white",
  className,
  mobileHome = false,
}: SiteHeaderProps) {
  return (
    <header
      // Positioned stacking context: the search panel hangs off its bottom edge.
      className={cn(
        "group/header relative z-30",
        tone === "white"
          ? // Black on white while a header panel (search, cart) is open.
            "text-white transition-colors duration-300 has-[[data-header-panel-open]]:bg-white has-[[data-header-panel-open]]:text-black motion-reduce:transition-none"
          : "text-black",
        className,
      )}
    >
      {tone === "white" && <HeaderScrolled />}
      <div
        className={cn(
          "relative mx-auto grid max-w-480 grid-cols-[1fr_auto_1fr] items-center gap-y-0 px-4 py-4 md:flex md:flex-nowrap md:justify-between md:gap-y-4 md:px-10 md:py-5",
          mobileHome && "px-6 pt-6 pb-4",
        )}
      >
        <MobileNavMenu items={siteConfig.nav} homeLayout={mobileHome} />
        <nav
          aria-label="Main"
          className="order-3 hidden w-full items-center gap-6 md:order-none md:flex md:w-auto"
        >
          {siteConfig.nav.map((item) =>
            "items" in item ? (
              <NavMenu
                key={item.label}
                label={item.label}
                items={item.items}
                className={navLink}
              />
            ) : (
              <Link key={item.label} href={item.href} className={navLink}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className={cn(
            "col-start-2 row-start-1 flex justify-self-center md:absolute md:top-1/2 md:left-1/2 md:order-none md:-translate-x-1/2 md:-translate-y-1/2 md:justify-self-auto",
          )}
        >
          <span className="relative flex h-[25.257px] items-center gap-[2.536px]">
            <ToneImage
              tone={tone}
              asset="logoMark"
              width={16}
              height={24}
              className="h-[24.139px] w-[15.902px] shrink-0 max-[360px]:h-[21px] max-[360px]:w-[14px]"
            />
            <ToneImage
              tone={tone}
              asset="wordmark"
              width={158}
              height={12}
              className="h-3 w-[158px] shrink-0 max-[360px]:h-auto max-[360px]:w-[135px]"
            />
            <ToneImage
              tone={tone}
              asset="logoTm"
              width={5}
              height={3}
              // In the flow after the wordmark, raised to its top-right corner.
              className="mt-[2.68px] -ml-[1.5px] h-[2.61px] w-[5.183px] shrink-0 self-start max-[360px]:hidden"
            />
          </span>
        </Link>

        <div
          className={cn(
            "col-start-3 row-start-1 flex items-center gap-2.5 justify-self-end md:order-none md:gap-5 md:justify-self-auto",
          )}
        >
          <IntroButton className={worldButton}>
            Switchblade World
            <span className="flex size-7 items-center justify-center rounded-[3px] bg-white text-primary">
              <StarMark className="h-3.5 w-auto" />
            </span>
          </IntroButton>
          <HeaderCurrency className={iconButton} />
          <HeaderSearch
            icon={
              <ToneImage tone={tone} asset="search" width={17} height={17} />
            }
            className={cn(iconButton, mobileHome && "md:flex")}
          />
          <Link
            href={siteConfig.wishlistHref}
            aria-label="Wishlist"
            className={cn(iconButton, "hidden md:flex")}
          >
            <ToneImage tone={tone} asset="wishlist" width={17} height={16} />
          </Link>
          <CartDrawer
            icon={<ToneImage tone={tone} asset="bag" width={14} height={16} />}
            className={iconButton}
          />
          <Link
            href={siteConfig.accountHref}
            aria-label="Account"
            className={cn(iconButton, "hidden md:flex")}
          >
            <ToneImage tone={tone} asset="account" width={16} height={17} />
          </Link>
        </div>
      </div>
    </header>
  );
}
