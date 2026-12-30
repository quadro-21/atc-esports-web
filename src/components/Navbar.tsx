import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Instagram,
  Menu,
  Settings,
  Trophy,
  Tv,
  X,
  Youtube,
} from "lucide-react";
import type { SiteConfig } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function Navbar({ config }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled || location.pathname !== "/"
            ? "bg-[#08060D]/90 backdrop-blur-xl border-b border-[#A020F0]/25 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
            : "bg-gradient-to-b from-[#08060D]/85 to-transparent py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src={config.org.logoUrl}
              alt={config.org.name}
              className="h-9 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_16px_rgba(160,32,240,0.55)]"
            />
            <div className="leading-none">
              <div className="font-extrabold tracking-[0.14em] text-base sm:text-lg text-white">
                {config.org.shortName}
                <span className="text-[#C76BFF] ml-1.5 font-semibold text-xs sm:text-sm tracking-[0.2em]">
                  ESPORTS
                </span>
              </div>
              <div className="text-[10px] tracking-[0.26em] text-[#B9A8CC] uppercase mt-0.5">
                {config.org.hashtag}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            <Link
              to="/"
              className={`transition-colors ${
                isActive("/") ? "text-[#C76BFF]" : "text-white/80 hover:text-white"
              }`}
            >
              Ana Sayfa
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className={`inline-flex items-center gap-1 transition-colors ${
                  isActive("/takim") ? "text-[#C76BFF]" : "text-white/80 hover:text-white"
                }`}
              >
                Takımlarımız
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {dropdownOpen && (
                <div className="absolute left-0 top-full pt-3 w-56">
                  <div className="rounded-xl border border-[#A020F0]/35 bg-[#110C1B]/95 backdrop-blur-xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
                    {config.branches.map((b) => (
                      <Link
                        key={b.slug}
                        to={`/takim/${b.slug}`}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm text-white/85 hover:text-white hover:bg-[#A020F0]/20 transition"
                      >
                        <span className="font-semibold tracking-wide">{b.name}</span>
                        <span className="text-[11px] text-[#C76BFF]">{b.players.length} Oyuncu</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/turnuvalar"
              className={`transition-colors ${
                isActive("/turnuvalar") ? "text-[#C76BFF]" : "text-white/80 hover:text-white"
              }`}
            >
              Turnuvalar
            </Link>

            <Link
              to="/medya"
              className={`transition-colors ${
                isActive("/medya") ? "text-[#C76BFF]" : "text-white/80 hover:text-white"
              }`}
            >
              Instagram Akışı
            </Link>
          </nav>

          {/* Right Pill Actions + PCIFIC-Style Circular Purple Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/turnuvalar"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 hover:border-[#C76BFF] hover:bg-[#A020F0]/15 text-xs font-semibold tracking-wide transition"
            >
              <Trophy className="w-3.5 h-3.5 text-[#C76BFF]" />
              Turnuvalar
            </Link>
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#A020F0]/60 bg-[#A020F0]/10 hover:bg-[#A020F0]/25 text-xs font-semibold tracking-wide text-[#E9D5FF] transition"
            >
              <Settings className="w-3.5 h-3.5 text-[#C76BFF]" />
              Yönetim
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Menüyü Aç"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#C76BFF] to-[#7E22CE] hover:from-[#D896FF] hover:to-[#9333EA] text-[#08060D] flex items-center justify-center shadow-[0_0_22px_rgba(160,32,240,0.55)] transition-transform hover:scale-105"
            >
              <Menu className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Overlay Menu (PCIFIC Signature Drawer) */}
      {menuOpen && (
        <div className="fixed inset-0 z-[100] bg-[#08060D]/95 backdrop-blur-2xl flex flex-col">
          <div className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between border-b border-[#A020F0]/20">
            <Link to="/" className="flex items-center gap-3">
              <img
                src={config.org.logoUrl}
                alt={config.org.name}
                className="h-10 w-auto drop-shadow-[0_0_16px_rgba(160,32,240,0.65)]"
              />
              <span className="font-extrabold tracking-[0.16em] text-lg">
                {config.org.name}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Menüyü Kapat"
              className="w-11 h-11 rounded-full bg-[#A020F0] hover:bg-[#C76BFF] text-[#08060D] flex items-center justify-center transition"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 grid md:grid-cols-2 gap-12 items-center overflow-y-auto">
            <div className="space-y-4">
              <p className="text-xs font-tactical tracking-[0.35em] text-[#C76BFF] uppercase mb-4">
                Menü
              </p>
              {[
                { label: "Ana Sayfa", to: "/" },
                { label: "Turnuva Merkezi", to: "/turnuvalar" },
                { label: "Instagram Akışı", to: "/medya" },
                { label: "Yönetim Paneli", to: "/admin" },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block text-3xl sm:text-4xl font-extrabold text-white/90 hover:text-[#C76BFF] hover:translate-x-2 transition-all"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-xs font-tactical tracking-[0.35em] text-[#C76BFF] uppercase mb-4">
                  Branşlarımız
                </p>
                <div className="space-y-3">
                  {config.branches.map((b) => (
                    <Link
                      key={b.slug}
                      to={`/takim/${b.slug}`}
                      className="flex items-center justify-between px-5 py-4 rounded-xl border border-[#A020F0]/35 bg-[#110C1B] hover:border-[#C76BFF] hover:bg-[#A020F0]/15 transition"
                    >
                      <span className="font-bold tracking-wider">{b.name}</span>
                      <span className="text-xs text-[#C76BFF] font-medium">
                        Kadroyu Gör →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-tactical tracking-[0.35em] text-[#C76BFF] uppercase mb-3">
                  Sosyal Medya
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {config.org.socials.instagram && (
                    <a
                      href={config.org.socials.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 hover:border-[#C76BFF] text-xs font-semibold transition"
                    >
                      <Instagram className="w-4 h-4 text-[#C76BFF]" />
                      Instagram
                    </a>
                  )}
                  {config.org.socials.twitch && (
                    <a
                      href={config.org.socials.twitch}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 hover:border-[#C76BFF] text-xs font-semibold transition"
                    >
                      <Tv className="w-4 h-4 text-[#C76BFF]" />
                      Twitch
                    </a>
                  )}
                  {config.org.socials.youtube && (
                    <a
                      href={config.org.socials.youtube}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 hover:border-[#C76BFF] text-xs font-semibold transition"
                    >
                      <Youtube className="w-4 h-4 text-[#C76BFF]" />
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
