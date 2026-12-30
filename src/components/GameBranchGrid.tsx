import { Link } from "react-router-dom";
import type { Branch, GameSlug } from "../types/site";

interface Props {
  branches: Branch[];
  hashtag?: string;
}

function GameIcon({ slug }: { slug: GameSlug }) {
  if (slug === "valorant") {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10 fill-white" aria-hidden="true">
        <path d="M8 14L33 46H22L8 28V14Z" />
        <path d="M56 14V28L40 48H29L56 14Z" />
      </svg>
    );
  }
  if (slug === "pubg") {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10 fill-none stroke-white" strokeWidth="3.5" aria-hidden="true">
        <path d="M16 34C16 20 23 12 32 12C41 12 48 20 48 34V46H16V34Z" />
        <path d="M16 28H48V38H16V28Z" className="fill-white/20" />
        <path d="M24 33H40" strokeLinecap="round" />
        <path d="M22 46V52M42 46V52" strokeLinecap="round" />
      </svg>
    );
  }
  // MLBB
  return (
    <svg viewBox="0 0 64 64" className="w-10 h-10 fill-white" aria-hidden="true">
      <path d="M32 6L52 18V46L32 58L12 46V18L32 6ZM32 14L20 21V43L32 50L44 43V21L32 14Z" />
      <path d="M32 20L39 32L32 44L25 32L32 20Z" />
    </svg>
  );
}

export default function GameBranchGrid({ branches, hashtag = "#ATCWIN" }: Props) {
  return (
    <section className="py-20 sm:py-24 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-tactical font-bold tracking-[0.38em] text-[#C76BFF] uppercase mb-2">
            {hashtag}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Takımlarımız
          </h2>
          <p className="text-sm sm:text-base text-[#B9A8CC] mt-3 max-w-xl mx-auto">
            {hashtag} ruhuyla üç farklı espor branşında zirve için mücadele ediyoruz.
          </p>
        </div>

        {/* PCIFIC Esports-style dark outlined rounded rectangle branch cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {branches.map((branch) => (
            <Link
              key={branch.slug}
              to={`/takim/${branch.slug}`}
              className="group relative flex items-center gap-5 px-7 py-7 rounded-2xl border border-[#A020F0]/55 bg-[#0F0A1A]/90 hover:bg-gradient-to-br hover:from-[#1D1036] hover:to-[#0F0A1A] hover:border-[#C76BFF] hover:shadow-[0_0_32px_rgba(160,32,240,0.35)] transition-all duration-300 overflow-hidden"
            >
              <div className="w-16 h-16 shrink-0 rounded-xl bg-[#A020F0]/15 border border-[#C76BFF]/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <GameIcon slug={branch.slug} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-xl tracking-[0.06em] uppercase text-white group-hover:text-[#E9D5FF] transition-colors">
                  {branch.name}
                </div>
                <div className="text-xs text-[#B9A8CC] mt-1">
                  {branch.players.length} Oyuncu · {branch.management.length} Yönetim
                </div>
                <div className="text-[11px] font-semibold text-[#C76BFF] mt-2 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Kadroyu İncele →
                </div>
              </div>
              <div className="pointer-events-none absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-[#A020F0]/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
