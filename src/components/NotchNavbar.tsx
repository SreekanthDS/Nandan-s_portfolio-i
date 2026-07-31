"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Instagram,
  Mail,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

// Custom Behance Icon SVG
const BehanceIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    width="1em"
    height="1em"
  >
    <path d="M22 7h-7V5h7v2zm-1.708 6.071c-.085-.688-.382-1.259-.891-1.713-.509-.454-1.184-.681-2.025-.681-.784 0-1.442.215-1.974.646-.532.431-.888 1.025-1.069 1.748h5.959zM17.29 19c1.173 0 2.138-.344 2.896-1.033.757-.689 1.186-1.579 1.286-2.667h-2.348c-.086.417-.293.752-.622 1.005-.329.253-.746.38-1.25.38-.636 0-1.144-.202-1.524-.606-.38-.404-.606-.975-.678-1.713h6.634c.057-.306.086-.606.086-.9 0-1.636-.454-2.923-1.362-3.861-.908-.938-2.148-1.407-3.72-1.407-1.636 0-2.934.492-3.894 1.477-.96 1-.144 2.378-1.44 4.134 0 1.742.476 3.107 1.428 4.095C14.134 18.514 15.485 19 17.29 19zM4.773 11.238c.607 0 1.092-.124 1.455-.371.364-.247.546-.628.546-1.143 0-.472-.17-.837-.51-1.096-.34-.259-.801-.388-1.383-.388H2.523v3.001h2.25v-.003zm.246 5.483c.727 0 1.309-.153 1.746-.46.437-.307.655-.768.655-1.383 0-.584-.218-1.018-.655-1.302-.437-.284-1.042-.426-1.815-.426H2.523v3.571h2.496zM0 5h5.045c1.477 0 2.602.327 3.375.981.773.654 1.16 1.542 1.16 2.664 0 .684-.176 1.282-.528 1.794-.352.512-.864.896-1.536 1.152.852.227 1.506.671 1.962 1.332.456.661.684 1.488.684 2.481 0 1.258-.426 2.254-1.278 2.988C8.032 19.126 6.74 19.5 5 19.5H0V5z" />
  </svg>
);

// Custom WhatsApp Icon SVG
const WhatsappIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    width="1em"
    height="1em"
  >
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

// Custom LinkedIn Icon SVG
const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    width="1em"
    height="1em"
  >
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

interface SocialLinkItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  glowClass: string;
}

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/nandan.nabodit?igsh=YWtnMXhic3RvenRv&utm_source=qr",
    icon: Instagram,
    glowClass: "hover:border-[var(--y)] hover:shadow-[0_0_18px_var(--y)] hover:text-[var(--y)]",
  },
  {
    label: "Behance",
    href: "https://www.behance.net/nandannabodit",
    icon: BehanceIcon,
    glowClass: "hover:border-[var(--y)] hover:shadow-[0_0_18px_var(--y)] hover:text-[var(--y)]",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/917978647778",
    icon: WhatsappIcon,
    glowClass: "hover:border-[var(--y)] hover:shadow-[0_0_18px_var(--y)] hover:text-[var(--y)]",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/nandan-nabodit-biswal-996478202?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    icon: LinkedinIcon,
    glowClass: "hover:border-[var(--y)] hover:shadow-[0_0_18px_var(--y)] hover:text-[var(--y)]",
  },
  {
    label: "Email",
    href: "mailto:Nandannabodit.work@gmail.com",
    icon: Mail,
    glowClass: "hover:border-[var(--y)] hover:shadow-[0_0_18px_var(--y)] hover:text-[var(--y)]",
  },
];

export function NotchNavbar({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-16 flex px-0 select-none",
          className
        )}
        {...props}
      >
        {/* Left Side Bar */}
        <div className="flex-1 h-10 bg-[#0c0c0c]/90 backdrop-blur-md z-20 relative min-w-0 border-b border-white/10">
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="39.5"
              x2="100%"
              y2="39.5"
              stroke="currentColor"
              strokeOpacity={0.15}
              strokeWidth={0.5}
              className="text-white"
            />
          </svg>
        </div>

        {/* Notch Container */}
        <div className="flex h-16 relative z-10 shrink-0 -ml-px">
          {/* Left Corner Notch Curve */}
          <div className="w-[45px] sm:w-[50px] h-full relative shrink-0">
            <div
              className="absolute inset-0 bg-[#0c0c0c]/90 backdrop-blur-md"
              style={{
                clipPath: "path('M0 0 H50 V64 C25 64 25 40 0 40 Z')",
              }}
            />
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 50 64"
            >
              <path
                d="M0 39.5 C25 39.5 25 63.5 50 63.5"
                fill="none"
                stroke="var(--y)"
                strokeOpacity={0.3}
                strokeWidth={1}
              />
            </svg>
          </div>

          {/* Center Slice */}
          <div className="flex-1 h-full relative min-w-[260px] sm:min-w-[360px] md:min-w-[460px] -ml-px bg-[#0c0c0c]/95 backdrop-blur-md border-b border-[var(--y)]/30">
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1="63.5"
                x2="100%"
                y2="63.5"
                stroke="var(--y)"
                strokeOpacity={0.4}
                strokeWidth={1}
              />
            </svg>

            {/* Navbar Content */}
            <div className="relative w-full h-full flex items-center justify-between px-3 sm:px-6 pb-1">
              {/* Desktop Logo-Only Social Icons with Border Glow */}
              <div className="hidden md:flex items-center gap-3">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.15, y: -2 }}
                      whileTap={{ scale: 0.92 }}
                      title={item.label}
                      className={cn(
                        "relative flex items-center justify-center w-9 h-9 rounded-full bg-black/60 border border-white/20 text-white/80 transition-all duration-300 cursor-pointer overflow-hidden",
                        item.glowClass
                      )}
                    >
                      <Icon className="w-4 h-4 transition-transform duration-300" />
                    </motion.a>
                  );
                })}
              </div>

              {/* Mobile Menu Toggle Button */}
              <button
                className="md:hidden p-2 text-white/80 hover:text-[var(--y)] transition-colors rounded-lg bg-white/5 border border-white/10"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle social menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 text-[var(--y)]" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>

              {/* Mobile View: Inline Social Icons — show 3 on tiny phones, 4 on wider */}
              <div className="flex md:hidden items-center gap-1 sm:gap-2 mr-1 sm:mr-3">
                {SOCIAL_LINKS.slice(0, 4).map((item, idx) => {
                  const Icon = item.icon;
                  // On very small screens only show first 3 icons
                  const isHiddenOnXs = idx === 3;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.label}
                      className={cn(
                        "flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 p-1.5 rounded-full bg-black/60 border border-white/20 text-white/80 transition-all shrink-0",
                        isHiddenOnXs ? "hidden xs:flex" : "flex",
                        item.glowClass
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </a>
                  );
                })}
              </div>

              {/* Right Side: INQUIRE Button */}
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollToSection("contact")}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full bg-[var(--y)] text-[var(--ink)] font-bold text-[11px] sm:text-xs mono-label shadow-[0_0_15px_rgba(255,200,0,0.3)] hover:shadow-[0_0_25px_rgba(255,200,0,0.7)] transition-all cursor-pointer border border-[var(--y)] shrink-0 ml-auto md:ml-0"
              >
                <span>INQUIRE</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>

          {/* Right Corner Notch Curve */}
          <div className="w-[45px] sm:w-[50px] h-full relative shrink-0 -ml-px">
            <div
              className="absolute inset-0 bg-[#0c0c0c]/90 backdrop-blur-md"
              style={{
                clipPath: "path('M0 0 H50 V40 C25 40 25 64 0 64 Z')",
              }}
            />
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 50 64"
            >
              <path
                d="M0 63.5 C25 63.5 25 39.5 50 39.5"
                fill="none"
                stroke="var(--y)"
                strokeOpacity={0.3}
                strokeWidth={1}
              />
            </svg>
          </div>
        </div>

        {/* Right Side Bar */}
        <div className="flex-1 h-10 bg-[#0c0c0c]/90 backdrop-blur-md z-20 relative min-w-0 -ml-px border-b border-white/10">
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="39.5"
              x2="100%"
              y2="39.5"
              stroke="currentColor"
              strokeOpacity={0.15}
              strokeWidth={0.5}
              className="text-white"
            />
          </svg>
        </div>
      </header>

      {/* Mobile Social Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-40 bg-[#0c0c0c]/95 backdrop-blur-xl border-b border-[var(--y)]/30 p-5 md:hidden shadow-2xl space-y-4"
          >
            <span className="mono-label text-[10px] text-[var(--y)] font-bold uppercase tracking-widest block mb-2">
              ✦ Connect & Social Links
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/90 hover:text-[var(--y)] hover:border-[var(--y)] transition-all"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Icon className="w-4 h-4 text-[var(--y)]" />
                    <span className="text-xs font-bold mono-label">
                      {item.label}
                    </span>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default NotchNavbar;
