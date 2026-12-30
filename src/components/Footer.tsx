import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Tv, Youtube } from "lucide-react";
import type { SiteConfig } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function Footer({ config }: Props) {
  const { org, branches } = config;
  return (
    <footer className="border-t border-[#A020F0]/25 bg-[#06040A] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <img
              src={org.logoUrl}
              alt={org.name}
              className="h-11 w-auto drop-shadow-[0_0_20px_rgba(160,32,240,0.5)]"
            />
            <div>
              <div className="font-extrabold text-xl tracking-[0.14em]">{org.name}</div>
              <div className="text-[11px] text-[#C76BFF] tracking-[0.28em]">{org.hashtag}</div>
            </div>
          </Link>
          <p className="text-sm text-[#B9A8CC] max-w-md leading-relaxed mb-5">
            {org.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#B9A8CC]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C76BFF]" />
              {org.location}
            </span>
            <a
              href={`mailto:${org.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition"
            >
              <Mail className="w-3.5 h-3.5 text-[#C76BFF]" />
              {org.email}
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-tactical tracking-[0.28em] text-[#C76BFF] uppercase mb-4">
            Takımlarımız
          </h4>
          <ul className="space-y-2.5 text-sm text-[#B9A8CC]">
            {branches.map((b) => (
              <li key={b.slug}>
                <Link to={`/takim/${b.slug}`} className="hover:text-white transition">
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-tactical tracking-[0.28em] text-[#C76BFF] uppercase mb-4">
            Hızlı Bağlantılar
          </h4>
          <ul className="space-y-2.5 text-sm text-[#B9A8CC] mb-5">
            <li>
              <Link to="/turnuvalar" className="hover:text-white transition">
                Turnuva Bilgileri
              </Link>
            </li>
            <li>
              <Link to="/medya" className="hover:text-white transition">
                Instagram Akışı
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white transition">
                Yönetim Paneli
              </Link>
            </li>
          </ul>
          <div className="flex items-center gap-2.5">
            {org.socials.instagram && (
              <a
                href={org.socials.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C76BFF] hover:bg-[#A020F0]/20 flex items-center justify-center transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {org.socials.twitch && (
              <a
                href={org.socials.twitch}
                target="_blank"
                rel="noreferrer"
                aria-label="Twitch"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C76BFF] hover:bg-[#A020F0]/20 flex items-center justify-center transition"
              >
                <Tv className="w-4 h-4" />
              </a>
            )}
            {org.socials.youtube && (
              <a
                href={org.socials.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#C76BFF] hover:bg-[#A020F0]/20 flex items-center justify-center transition"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E7AA6]">
          <span>
            © {new Date().getFullYear()} {org.name}. Tüm hakları saklıdır.
          </span>
          <span className="font-tactical tracking-[0.22em] uppercase text-[#C76BFF]/80">
            EST. {org.foundedYear} · {org.hashtag}
          </span>
        </div>
      </div>
    </footer>
  );
}
