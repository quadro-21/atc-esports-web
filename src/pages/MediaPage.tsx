import { useState } from "react";
import { ExternalLink, Instagram } from "lucide-react";
import InstagramFeed from "../components/InstagramFeed";
import type { SiteConfig } from "../types/site";

interface Props {
  config: SiteConfig;
}

export default function MediaPage({ config }: Props) {
  const [mediaFilter, setMediaFilter] = useState<"all" | "video" | "image">("all");
  const igUrl =
    config.org.socials.instagram ||
    `https://instagram.com/${config.instagram.username}`;

  return (
    <div className="pt-28 pb-16 min-h-screen relative">
      <div className="ghost-watermark hidden sm:block absolute left-1/2 top-24 -translate-x-1/2 text-[10vw] whitespace-nowrap">
        Instagram
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-tactical font-bold tracking-[0.36em] text-[#C76BFF] uppercase mb-2">
            <Instagram className="w-4 h-4" />@{config.instagram.username}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Instagram Akışı
          </h1>
          <p className="text-sm sm:text-base text-[#B9A8CC] mt-3">
            Instagram'da paylaşılan tüm gönderi, albüm ve Reels videoları otomatik olarak bu sayfaya düşer.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <a
              href={igUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#A020F0] to-[#7E22CE] hover:from-[#C76BFF] hover:to-[#9333EA] text-xs font-bold text-white transition"
            >
              <Instagram className="w-4 h-4" />
              Instagram'da Takip Et
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex gap-2 p-1.5 rounded-full border border-[#A020F0]/35 bg-[#110C1B]">
            {[
              { id: "all", label: "Tümü" },
              { id: "video", label: "Reels / Video" },
              { id: "image", label: "Fotoğraf / Albüm" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMediaFilter(item.id as "all" | "video" | "image")}
                className={`px-5 py-2 rounded-full text-xs font-bold transition ${
                  mediaFilter === item.id
                    ? "bg-[#A020F0] text-white"
                    : "text-[#B9A8CC] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <InstagramFeed mediaFilter={mediaFilter} showHeaderMeta={true} />
      </div>
    </div>
  );
}
