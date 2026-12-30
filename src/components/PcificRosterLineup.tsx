import { useState } from "react";
import { Instagram, Shield, Sparkles, Twitter, X } from "lucide-react";
import type { Branch, Player } from "../types/site";

interface Props {
  branch: Branch;
  logoUrl: string;
  showHeader?: boolean;
  showManagement?: boolean;
}

export default function PcificRosterLineup({
  branch,
  logoUrl,
  showHeader = true,
  showManagement = true,
}: Props) {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  return (
    <div className="relative">
      {/* PCIFIC-style centered circular team emblem + bold heading */}
      {showHeader && (
        <div className="text-center mb-6 px-4">
          <div className="inline-flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36 rounded-full border border-[#C76BFF]/35 bg-[#110C1B]/80 shadow-[0_0_48px_rgba(160,32,240,0.35)] mb-5 p-4">
            <img
              src={logoUrl}
              alt={branch.displayTitle}
              className="w-full h-full object-contain drop-shadow-[0_0_18px_rgba(160,32,240,0.65)]"
            />
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-wide text-white">
            {branch.displayTitle}
          </h2>
          <p className="text-sm text-[#B9A8CC] mt-2 max-w-xl mx-auto">
            {branch.tagline}
          </p>
        </div>
      )}

      {/* Subtle hint */}
      <p className="text-center text-xs text-[#8E7AA6] mb-1">
        Oyuncunun üzerine gelerek tanıtımı gör · Detay için tıkla
      </p>

      {/* PCIFIC ESPORTS Overlapping Cutout Player Row */}
      <div className="relative overflow-hidden sm:overflow-visible">
        {/* Soft horizontal purple floor spotlight */}
        <div
          className="pointer-events-none absolute left-1/2 bottom-16 -translate-x-1/2 w-[82%] max-w-4xl h-28 rounded-full blur-3xl opacity-35"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(160,32,240,0.7) 0%, rgba(160,32,240,0) 72%)",
          }}
        />
        <div className="pcific-team-row">
          {branch.players.map((player) => (
            <div
              key={player.id}
              className="pcific-player"
              role="button"
              tabIndex={0}
              aria-label={`${player.ign} — ${player.fullName}`}
              onClick={() => setSelectedPlayer(player)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedPlayer(player);
                }
              }}
            >
              <div className="pcific-aura" />
              <img src={player.image} alt={`${player.ign} - ${player.fullName}`} />

              {/* Hover Info Card (PCIFIC exact minimalist overlay: IGN + Real Name) */}
              <div className="pcific-info">
                <h4 className="text-xl sm:text-2xl font-extrabold text-white tracking-wide leading-tight">
                  {player.ign}
                </h4>
                <p className="text-xs sm:text-sm text-[#D8C9EC] mt-0.5 leading-snug">
                  {player.fullName}
                </p>
                <span className="inline-block mt-1.5 text-[10px] font-tactical font-bold tracking-[0.22em] uppercase text-[#C76BFF]">
                  {player.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Takım Yönetimi (PCIFIC bordered dark cards) */}
      {showManagement && branch.management.length > 0 && (
        <div className="mt-12 sm:mt-16 max-w-5xl mx-auto px-4">
          <h3 className="text-center text-2xl sm:text-3xl font-extrabold tracking-wide mb-9">
            Takım Yönetimi
          </h3>
          <div className="flex flex-wrap justify-center gap-6">
            {branch.management.map((staff) => (
              <div
                key={staff.id}
                className="w-64 rounded-[10px] border border-white/75 hover:border-[#C76BFF] bg-[#0D0916] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(160,32,240,0.28)]"
              >
                <div className="h-[185px] bg-[#110C1B] flex items-end justify-center overflow-hidden">
                  <img
                    src={staff.image}
                    alt={staff.fullName}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="border-t border-[#555] px-4 py-4 text-center">
                  <h4 className="text-[15px] font-bold text-white leading-snug">
                    {staff.fullName}{" "}
                    {staff.ign && (
                      <span className="text-[#C76BFF]">"{staff.ign}"</span>
                    )}
                  </h4>
                  <p className="text-[12px] text-[#B9A8CC] mt-1">{staff.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional Player Detail Modal on Click */}
      {selectedPlayer && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedPlayer(null)}
        >
          <div
            className="relative max-w-2xl w-full rounded-2xl border border-[#C76BFF]/45 bg-[#0E0918] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(160,32,240,0.28)] grid sm:grid-cols-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPlayer(null)}
              aria-label="Kapat"
              className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/10 hover:bg-[#A020F0] flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="sm:col-span-2 bg-gradient-to-b from-[#231242] to-[#0E0918] flex items-end justify-center pt-6 px-3 min-h-[260px]">
              <img
                src={selectedPlayer.image}
                alt={selectedPlayer.ign}
                className="h-64 sm:h-72 object-contain object-bottom drop-shadow-[0_0_24px_rgba(160,32,240,0.45)]"
              />
            </div>

            <div className="sm:col-span-3 p-6 sm:p-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-tactical tracking-[0.28em] uppercase text-[#C76BFF] mb-2">
                <Shield className="w-3.5 h-3.5" />
                {branch.name} · {selectedPlayer.country}
              </div>
              <h3 className="text-3xl font-extrabold tracking-wide text-white">
                {selectedPlayer.ign}
              </h3>
              <p className="text-sm text-[#B9A8CC] mt-0.5">{selectedPlayer.fullName}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#A020F0]/20 border border-[#C76BFF]/35 text-xs font-semibold text-[#E9D5FF]">
                  {selectedPlayer.role}
                </span>
                {selectedPlayer.signature && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs text-[#D8C9EC]">
                    <Sparkles className="w-3 h-3 text-[#C76BFF]" />
                    {selectedPlayer.signature}
                  </span>
                )}
              </div>

              {selectedPlayer.bio && (
                <p className="text-sm text-[#C7B8DB] leading-relaxed mt-5">
                  {selectedPlayer.bio}
                </p>
              )}

              {(selectedPlayer.socials?.instagram || selectedPlayer.socials?.twitter) && (
                <div className="flex items-center gap-2.5 mt-6">
                  {selectedPlayer.socials.instagram && (
                    <a
                      href={selectedPlayer.socials.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#C76BFF] text-xs transition"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[#C76BFF]" />
                      Instagram
                    </a>
                  )}
                  {selectedPlayer.socials.twitter && (
                    <a
                      href={selectedPlayer.socials.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/20 hover:border-[#C76BFF] text-xs transition"
                    >
                      <Twitter className="w-3.5 h-3.5 text-[#C76BFF]" />
                      X / Twitter
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
