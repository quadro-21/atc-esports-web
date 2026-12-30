import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Instagram, Trophy, Tv, Users } from "lucide-react";
import GameBranchGrid from "../components/GameBranchGrid";
import InstagramFeed from "../components/InstagramFeed";
import PcificRosterLineup from "../components/PcificRosterLineup";
import TournamentCard from "../components/TournamentCard";
import type { SiteConfig } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function HomePage({ config }: Props) {
  const { org, branches, tournaments } = config;
  const [activeSlug, setActiveSlug] = useState(branches[0]?.slug || "valorant");
  const activeBranch =
    branches.find((b) => b.slug === activeSlug) || branches[0];

  const featuredTournament =
    tournaments.find((t) => t.status === "live") ||
    tournaments.find((t) => t.status === "upcoming") ||
    tournaments[0];

  const previewTournaments = [
    ...tournaments.filter((t) => t.status === "live"),
    ...tournaments.filter((t) => t.status === "upcoming"),
    ...tournaments.filter((t) => t.status === "completed"),
  ].slice(0, 3);

  return (
    <div className="relative">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden atc-grid-bg">
        {/* Dramatic obsidian-purple hero glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-[#A020F0]/22 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[440px] h-[440px] rounded-full bg-[#581C87]/28 blur-[120px]" />

        {/* Massive ghost watermark behind hero */}
        <div className="ghost-watermark hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[14vw] whitespace-nowrap">
          ATC ESPORTS
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C76BFF]/40 bg-[#A020F0]/15 text-[11px] font-tactical font-bold tracking-[0.28em] text-[#E9D5FF] uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-[#C76BFF] animate-pulse-dot" />
              {org.hashtag} · {org.subSlogan}
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black leading-[1.04] tracking-tight">
              <span className="block text-white">{org.name}</span>
              <span className="block mt-2 bg-gradient-to-r from-[#E9D5FF] via-[#C76BFF] to-[#9333EA] bg-clip-text text-transparent purple-text-glow">
                {org.slogan}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#C4B5D6] max-w-xl mx-auto lg:mx-0 mt-6 leading-relaxed">
              {org.description}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 mt-8">
              <Link
                to={`/takim/${activeBranch?.slug || "valorant"}`}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#A020F0] to-[#7E22CE] hover:from-[#C76BFF] hover:to-[#9333EA] text-sm font-bold tracking-wide text-white shadow-[0_0_28px_rgba(160,32,240,0.45)] transition-all hover:scale-[1.03]"
              >
                <Users className="w-4 h-4" />
                Kadroları Gör
              </Link>
              <Link
                to="/turnuvalar"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/25 hover:border-[#C76BFF] hover:bg-[#A020F0]/15 text-sm font-semibold tracking-wide text-white transition"
              >
                <Trophy className="w-4 h-4 text-[#C76BFF]" />
                Turnuva Bilgileri
              </Link>
            </div>
          </div>

          {/* Right Hero Emblem + Live Tournament Spotlight */}
          <div className="lg:col-span-5 flex flex-col items-center gap-6">
            <div className="relative animate-float-slow">
              <div className="absolute inset-0 rounded-full bg-[#A020F0]/35 blur-3xl scale-90" />
              <img
                src={org.logoUrl}
                alt={org.name}
                className="relative w-56 sm:w-72 lg:w-80 h-auto object-contain drop-shadow-[0_0_40px_rgba(160,32,240,0.72)]"
              />
            </div>

            {featuredTournament && (
              <Link
                to="/turnuvalar"
                className="w-full max-w-sm rounded-2xl border border-[#C76BFF]/40 bg-[#110C1B]/85 backdrop-blur-xl p-4 hover:border-[#C76BFF] hover:shadow-[0_0_28px_rgba(160,32,240,0.3)] transition"
              >
                <div className="flex items-center justify-between text-[10px] font-tactical font-bold tracking-[0.26em] uppercase mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-rose-300">
                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse-dot" />
                    {featuredTournament.status === "live"
                      ? "CANLI TURNUVA"
                      : "SIRADAKİ TURNUVA"}
                  </span>
                  <span className="text-[#C76BFF] uppercase">
                    {featuredTournament.game}
                  </span>
                </div>
                <div className="font-bold text-sm text-white truncate">
                  {featuredTournament.name}
                </div>
                <div className="flex items-center justify-between text-xs text-[#B9A8CC] mt-2">
                  <span>Ödül: {featuredTournament.prizePool}</span>
                  <span className="inline-flex items-center gap-1 text-[#C76BFF] font-semibold">
                    <Tv className="w-3.5 h-3.5" />
                    Detay →
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ================= #ATCWIN — TAKIMLARIMIZ ================= */}
      <GameBranchGrid branches={branches} hashtag={org.hashtag} />

      {/* ================= PCIFIC-STYLE ROSTER SHOWCASE ================= */}
      {activeBranch && (
        <section className="py-20 sm:py-24 relative border-y border-[#A020F0]/20 bg-[#0B0713]/75">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <span className="inline-block text-xs font-tactical font-bold tracking-[0.38em] text-[#C76BFF] uppercase mb-2">
                ROSTER SHOWCASE
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                Kadro Vitrini
              </h2>

              {/* Branch Switcher Tabs */}
              <div className="inline-flex flex-wrap justify-center gap-2 mt-7 p-1.5 rounded-full border border-[#A020F0]/35 bg-[#120C1F]">
                {branches.map((b) => (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => setActiveSlug(b.slug)}
                    className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all ${
                      b.slug === activeBranch.slug
                        ? "bg-gradient-to-r from-[#A020F0] to-[#7E22CE] text-white shadow-[0_0_20px_rgba(160,32,240,0.45)]"
                        : "text-[#B9A8CC] hover:text-white"
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            <PcificRosterLineup
              branch={activeBranch}
              logoUrl={org.logoUrl}
              showHeader={false}
              showManagement={false}
            />

            <div className="text-center mt-2">
              <Link
                to={`/takim/${activeBranch.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#C76BFF]/50 hover:bg-[#A020F0] text-xs font-bold tracking-wider uppercase text-white transition"
              >
                Tam Kadro & Takım Yönetimi ({activeBranch.name})
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ================= TURNUVA MERKEZİ ================= */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-tactical font-bold tracking-[0.38em] text-[#C76BFF] uppercase mb-2">
              REKABET
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Turnuva Merkezi
            </h2>
          </div>
          <Link
            to="/turnuvalar"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C76BFF] hover:text-white transition"
          >
            Tüm Turnuvalar
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {previewTournaments.map((t) => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </div>
      </section>

      {/* ================= INSTAGRAM CANLI AKIŞ ================= */}
      <section className="py-20 sm:py-24 border-t border-[#A020F0]/20 bg-[#0A0711]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-tactical font-bold tracking-[0.34em] text-[#C76BFF] uppercase mb-2">
                <Instagram className="w-3.5 h-3.5" />
                CANLI AKIŞ
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                Instagram'dan Son Paylaşımlar
              </h2>
              <p className="text-sm text-[#B9A8CC] mt-2">
                Instagram'da paylaştığın her gönderi ve Reels otomatik olarak burada yayınlanır.
              </p>
            </div>
            <Link
              to="/medya"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C76BFF] hover:text-white transition shrink-0"
            >
              Tüm Paylaşımlar
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <InstagramFeed limit={6} showHeaderMeta={true} />
        </div>
      </section>

      {/* ================= HAKKIMIZDA (PCIFIC Ghost Watermark Style) ================= */}
      <section className="py-24 relative overflow-hidden">
        <div className="ghost-watermark hidden sm:block absolute left-1/2 -top-4 -translate-x-1/2 text-[11vw] whitespace-nowrap">
          Hakkımızda
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block text-xs font-tactical font-bold tracking-[0.36em] text-[#C76BFF] uppercase mb-2">
              {org.foundedYear}'DEN BERİ
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-5">
              Hakkımızda
            </h2>
            <p className="text-sm sm:text-base text-[#C4B5D6] leading-relaxed">
              {org.description}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {org.stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-[#A020F0]/35 bg-[#110C1B]/85 p-6 text-center hover:border-[#C76BFF] transition"
              >
                <div className="text-3xl sm:text-4xl font-black bg-gradient-to-b from-white to-[#C76BFF] bg-clip-text text-transparent">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm text-[#B9A8CC] mt-2 font-medium">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
