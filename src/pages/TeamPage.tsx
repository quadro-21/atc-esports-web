import { Link, useParams } from "react-router-dom";
import PcificRosterLineup from "../components/PcificRosterLineup";
import TournamentCard from "../components/TournamentCard";
import type { SiteConfig } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function TeamPage({ config }: Props) {
  const { branch: slug } = useParams<{ branch: string }>();
  const activeBranch =
    config.branches.find((b) => b.slug === slug) || config.branches[0];

  const branchTournaments = config.tournaments.filter(
    (t) => t.game === activeBranch.slug
  );

  return (
    <div className="pt-28 pb-16 min-h-screen relative overflow-hidden">
      {/* Subtle purple ambient glow */}
      <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 w-[720px] h-[380px] rounded-full bg-[#A020F0]/18 blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quick Branch Switcher */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex flex-wrap justify-center gap-2 p-1.5 rounded-full border border-[#A020F0]/35 bg-[#110C1B]/90">
            {config.branches.map((b) => (
              <Link
                key={b.slug}
                to={`/takim/${b.slug}`}
                className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition ${
                  b.slug === activeBranch.slug
                    ? "bg-gradient-to-r from-[#A020F0] to-[#7E22CE] text-white shadow-[0_0_20px_rgba(160,32,240,0.45)]"
                    : "text-[#B9A8CC] hover:text-white"
                }`}
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Full PCIFIC Esports Roster Presentation + Takım Yönetimi */}
        <PcificRosterLineup
          branch={activeBranch}
          logoUrl={config.org.logoUrl}
          showHeader={true}
          showManagement={true}
        />

        {/* Branch-specific Tournaments */}
        {branchTournaments.length > 0 && (
          <section className="mt-24 pt-16 border-t border-[#A020F0]/20">
            <div className="text-center mb-10">
              <span className="inline-block text-xs font-tactical font-bold tracking-[0.34em] text-[#C76BFF] uppercase mb-2">
                {activeBranch.name}
              </span>
              <h3 className="text-2xl sm:text-4xl font-extrabold">
                Turnuvalar & Sonuçlar
              </h3>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branchTournaments.map((t) => (
                <TournamentCard key={t.id} tournament={t} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
