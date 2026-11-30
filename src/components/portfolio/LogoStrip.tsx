import LogoLoop from "@/components/LogoLoop";
import { cn } from "@/lib/utils";

const BRAND_LINKS: Record<string, { title: string; href: string }> = {
  jw_marriott: {
    title: "JW Marriott",
    href: "https://www.marriott.com/jw-marriott/travel.mi",
  },
  hyatt_regency: { title: "Hyatt Regency", href: "https://www.hyatt.com" },
  acid_moons: { title: "Acid Moons", href: "https://acidmoons.com" },
  "acid moons": { title: "Acid Moons", href: "https://acidmoons.com" },
  mark_weins: { title: "Mark Wiens", href: "https://www.youtube.com/@markwiens" },
  "the-kin-hotel": { title: "The Kin Hotel", href: "https://thekinhotel.com" },
  the_chosen: {
    title: "The Chosen",
    href: "https://www.youtube.com/@TheChosenSeries",
  },
  channels4_profile: {
    title: "5 Things Show",
    href: "https://www.youtube.com/@5ThingsShow",
  },
  "screenshot 2026-07-28 131329": {
    title: "Avinash Kotekar",
    href: "https://avinashkotekar.com/home/",
  },
  avinash_kotekar: {
    title: "Avinash Kotekar",
    href: "https://avinashkotekar.com/home/",
  },
};

const FALLBACK_BRANDS = [
  { name: "JW Marriott", href: "https://www.marriott.com/jw-marriott/travel.mi" },
  { name: "Hyatt Regency", href: "https://www.hyatt.com" },
  { name: "Acid Moons", href: "https://acidmoons.com" },
  { name: "Mark Wiens", href: "https://www.youtube.com/@markwiens" },
  { name: "The Kin Hotel", href: "https://thekinhotel.com" },
  { name: "Sony", href: "https://www.sony.com" },
  { name: "Nikon", href: "https://www.nikon.com" },
  { name: "Canon", href: "https://www.canon.com" },
];

export function LogoStrip({ localLogos }: { localLogos?: string[] }) {
  const hasLocalLogos = Boolean(localLogos && localLogos.length > 0);

  const logos = hasLocalLogos
    ? localLogos!.slice(0, 8).map((logoSrc) => {
        const filename = logoSrc.split("/").pop() || "";
        const stem = filename.substring(0, filename.lastIndexOf(".")).toLowerCase().trim();
        let match = BRAND_LINKS[stem];
        if (!match) {
          const key = Object.keys(BRAND_LINKS).find((k) => stem.includes(k) || k.includes(stem));
          if (key) match = BRAND_LINKS[key];
        }

        const href = match?.href;
        const title =
          match?.title || stem.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        const hasValidHref = Boolean(href && href !== "#");

        return (
          <a
            key={logoSrc}
            href={hasValidHref ? href : undefined}
            target={hasValidHref ? "_blank" : undefined}
            rel={hasValidHref ? "noopener noreferrer" : undefined}
            onClick={(e) => {
              if (!hasValidHref) e.preventDefault();
            }}
            title={hasValidHref ? `Visit ${title}` : title}
            className={cn(
              "group flex shrink-0 flex-col items-center gap-2.5 no-underline",
              hasValidHref ? "cursor-pointer" : "cursor-default",
            )}
          >
            <div className="relative flex aspect-square h-24 w-24 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--y)] group-hover:bg-white/[0.08] group-hover:shadow-[0_0_20px_rgba(255,200,0,0.25)] sm:h-28 sm:w-28">
              <img
                src={logoSrc}
                alt={title}
                className="h-full w-full object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            <div className="flex max-w-[140px] items-center justify-center rounded-full border border-white/15 bg-black/70 px-3 py-1 backdrop-blur-sm transition-all duration-300 group-hover:border-[var(--y)] group-hover:shadow-[0_0_12px_var(--y)]">
              <span
                className="text-center text-white/80 transition-colors duration-200 group-hover:text-[var(--y)]"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                }}
              >
                {title}
              </span>
            </div>
          </a>
        );
      })
    : FALLBACK_BRANDS.map((b) => (
        <a
          key={b.name}
          href={b.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Visit ${b.name}`}
          className="group flex shrink-0 cursor-pointer flex-col items-center gap-2.5 no-underline"
        >
          <div className="relative flex aspect-square h-24 w-24 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--y)] group-hover:bg-white/[0.08] group-hover:shadow-[0_0_20px_rgba(255,200,0,0.25)] sm:h-28 sm:w-28">
            <span
              className="text-white/60 transition-colors group-hover:text-[var(--y)]"
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: "0.15em",
              }}
            >
              {b.name.charAt(0)}
            </span>
          </div>
          <div className="flex max-w-[140px] items-center justify-center rounded-full border border-white/15 bg-black/70 px-3 py-1 backdrop-blur-sm transition-all duration-300 group-hover:border-[var(--y)] group-hover:shadow-[0_0_12px_var(--y)]">
            <span
              className="text-center text-white/80 transition-colors duration-200 group-hover:text-[var(--y)]"
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 10,
                letterSpacing: "0.14em",
                whiteSpace: "nowrap",
                textTransform: "uppercase",
              }}
            >
              {b.name}
            </span>
          </div>
        </a>
      ));

  return (
    <section className="relative col-span-6 my-2 flex flex-col justify-center overflow-hidden py-4 lg:col-span-12 lg:row-span-1">
      <div className="mb-6 flex items-center justify-center px-2">
        <div className="group flex w-full max-w-md items-center justify-center gap-3 rounded-2xl border-2 border-white/20 bg-black/80 px-6 py-3 shadow-xl backdrop-blur-md transition-all duration-300 hover:border-[var(--y)] hover:shadow-[0_0_20px_var(--y)]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--y)]" />
          <span className="mono-label text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--y)] sm:text-sm">
            Brands & Clients
          </span>
        </div>
      </div>

      <LogoLoop
        logos={logos}
        speed={30}
        direction="left"
        logoHeight={160}
        gap={40}
        scaleOnHover={false}
        fadeOut
        fadeOutColor="transparent"
        ariaLabel="Companies and brands worked with"
        useCustomRender
        pauseOnHover
      />
    </section>
  );
}
