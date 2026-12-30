import { Calendar, ExternalLink, Trophy, Tv } from "lucide-react";
import type { Tournament } from "../types/site";

interface Props {
  tournament: Tournament;
}

const GAME_LABELS: Record<string, string> = {
  valorant: "VALORANT",
  pubg: "PUBG",
  mlbb: "MOBILE LEGENDS",
};

function statusBadge(status: Tournament["status"]) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/45 text-[11px] font-bold tracking-wider text-rose-200 uppercase">
        <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse-dot" />
        CANLI
      </span>
    );
  }
  if (status === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#A020F0]/20 border border-[#C76BFF]/45 text-[11px] font-bold tracking-wider text-[#E9D5FF] uppercase">
        YAKLAŞAN
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold tracking-wider text-[#D0C4E0] uppercase">
      TAMAMLANDI
    </span>
  );
}

function formatDateShort(dateStr: string) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return dateStr;
  }
}

export default function TournamentCard({ tournament }: Props) {
  return (
    <article className="flex flex-col rounded-2xl border border-[#A020F0]/30 hover:border-[#C76BFF]/70 bg-[#100A1B]/90 overflow-hidden transition-all duration-300 hover:shadow-[0_12px_36px_rgba(160,32,240,0.22)]">
      {/* Header */}
      <div className="p-6 pb-4 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-tactical font-bold tracking-[0.26em] text-[#C76BFF] uppercase">
            {GAME_LABELS[tournament.game] || tournament.game}
          </span>
          {statusBadge(tournament.status)}
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
          {tournament.name}
        </h3>
        <p className="text-xs text-[#9D89B8] mt-1">
          {tournament.organizer} · {tournament.format}
        </p>

        <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-white/5 text-center">
          <div className="rounded-lg bg-white/[0.03] px-2 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[#9D89B8]">Tarih</div>
            <div className="text-xs font-semibold text-white mt-0.5 flex items-center justify-center gap-1">
              <Calendar className="w-3 h-3 text-[#C76BFF]" />
              {formatDateShort(tournament.startDate)}
            </div>
          </div>
          <div className="rounded-lg bg-white/[0.03] px-2 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[#9D89B8]">Ödül</div>
            <div className="text-xs font-bold text-[#E9D5FF] mt-0.5">
              {tournament.prizePool}
            </div>
          </div>
          <div className="rounded-lg bg-white/[0.03] px-2 py-2">
            <div className="text-[10px] uppercase tracking-wider text-[#9D89B8]">Durum</div>
            <div className="text-xs font-semibold text-white mt-0.5 truncate flex items-center justify-center gap-1">
              <Trophy className="w-3 h-3 text-[#C76BFF] shrink-0" />
              <span className="truncate">{tournament.placement}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Matches */}
      <div className="p-5 flex-1">
        <div className="text-[10px] font-tactical font-bold tracking-[0.26em] text-[#9D89B8] uppercase mb-2.5">
          Maç Programı / Sonuçlar
        </div>
        {tournament.matches.length === 0 ? (
          <div className="text-xs text-[#8E7AA6] py-3">
            Maç eşleşmeleri açıklandığında burada görünecek.
          </div>
        ) : (
          <div className="space-y-2">
            {tournament.matches.map((m, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#0A0612] border border-white/5 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    ATC vs {m.opponent}
                  </div>
                  <div className="text-[10px] text-[#9D89B8] truncate">
                    {m.mapOrStage}
                  </div>
                </div>
                {m.result === "upcoming" ? (
                  <span className="shrink-0 px-2 py-0.5 rounded bg-[#A020F0]/20 text-[#E9D5FF] text-[10px] font-semibold">
                    {formatDateShort(m.date)}
                  </span>
                ) : (
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded font-tactical font-bold text-sm ${
                      m.result === "win"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                    }`}
                  >
                    {m.scoreUs} - {m.scoreThem}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-5 pb-5 flex items-center gap-2.5">
        {tournament.streamUrl && (
          <a
            href={tournament.streamUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#A020F0]/20 hover:bg-[#A020F0] border border-[#C76BFF]/40 text-xs font-semibold text-white transition"
          >
            <Tv className="w-3.5 h-3.5" />
            Yayın
          </a>
        )}
        {tournament.bracketUrl && (
          <a
            href={tournament.bracketUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-white/15 hover:border-[#C76BFF] text-xs font-semibold text-[#D8C9EC] hover:text-white transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Turnuva Detay
          </a>
        )}
      </div>
    </article>
  );
}
