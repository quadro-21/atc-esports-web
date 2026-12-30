import { useState } from "react";
import { Calendar, Flame, Trophy } from "lucide-react";
import TournamentCard from "../components/TournamentCard";
import type { GameSlug, SiteConfig, TournamentStatus } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function TournamentsPage({ config }: Props) {
  const [gameFilter, setGameFilter] = useState<"all" | GameSlug>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TournamentStatus>("all");

  const filtered = config.tournaments.filter((t) => {
    if (gameFilter !== "all" && t.game !== gameFilter) return false;
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    return true;
  });

  const liveCount = config.tournaments.filter((t) => t.status === "live").length;
  const upcomingCount = config.tournaments.filter((t) => t.status === "upcoming").length;
  const completedCount = config.tournaments.filter((t) => t.status === "completed").length;

  return (
    <div className="pt-28 pb-16 min-h-screen relative">
      <div className="ghost-watermark hidden sm:block absolute left-1/2 top-24 -translate-x-1/2 text-[10vw] whitespace-nowrap">
        Turnuvalar
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-tactical font-bold tracking-[0.38em] text-[#C76BFF] uppercase mb-2">
            {config.org.hashtag} · TAKVİM & SONUÇLAR
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Turnuva Merkezi
          </h1>
          <p className="text-sm sm:text-base text-[#B9A8CC] mt-3">
            VALORANT, PUBG ve Mobile Legends branşlarındaki tüm aktif, yaklaşan ve tamamlanan turnuvalar.
          </p>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-2xl mx-auto mb-10">
          <div className="rounded-2xl border border-rose-500/35 bg-[#120B1F] p-4 text-center">
            <Flame className="w-5 h-5 text-rose-400 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{liveCount}</div>
            <div className="text-[11px] text-[#B9A8CC]">Canlı</div>
          </div>
          <div className="rounded-2xl border border-[#A020F0]/40 bg-[#120B1F] p-4 text-center">
            <Calendar className="w-5 h-5 text-[#C76BFF] mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{upcomingCount}</div>
            <div className="text-[11px] text-[#B9A8CC]">Yaklaşan</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#120B1F] p-4 text-center">
            <Trophy className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{completedCount}</div>
            <div className="text-[11px] text-[#B9A8CC]">Tamamlanan</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 rounded-2xl border border-[#A020F0]/25 bg-[#110C1B]/80 p-4">
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { id: "all", label: "Tüm Oyunlar" },
              { id: "valorant", label: "VALORANT" },
              { id: "pubg", label: "PUBG" },
              { id: "mlbb", label: "MOBILE LEGENDS" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setGameFilter(item.id as "all" | GameSlug)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition ${
                  gameFilter === item.id
                    ? "bg-[#A020F0] text-white"
                    : "bg-white/5 text-[#B9A8CC] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {[
              { id: "all", label: "Tüm Durumlar" },
              { id: "live", label: "Canlı" },
              { id: "upcoming", label: "Yaklaşan" },
              { id: "completed", label: "Tamamlandı" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id as "all" | TournamentStatus)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition border ${
                  statusFilter === item.id
                    ? "border-[#C76BFF] bg-[#A020F0]/20 text-white"
                    : "border-white/10 text-[#B9A8CC] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-white/10 bg-[#110C1B]/50 text-[#B9A8CC]">
            Seçtiğiniz filtrelere uygun turnuva bulunamadı.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t) => (
              <TournamentCard key={t.id} tournament={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
