import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Instagram,
  Layers,
  Play,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
import { fetchInstagramFeed, refreshInstagramFeed } from "../lib/api";
import type { InstagramFeedResponse, InstagramPost } from "../types/site";

interface Props {
  limit?: number;
  mediaFilter?: "all" | "video" | "image";
  showHeaderMeta?: boolean;
}

function formatDateTR(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function InstagramFeed({
  limit,
  mediaFilter = "all",
  showHeaderMeta = true,
}: Props) {
  const [feed, setFeed] = useState<InstagramFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activePost, setActivePost] = useState<InstagramPost | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const load = useCallback(async () => {
    try {
      const data = await fetchInstagramFeed();
      setFeed(data);
    } catch {
      // Keep previous feed if transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [load]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await refreshInstagramFeed();
      setFeed(data);
    } finally {
      setRefreshing(false);
    }
  };

  const openPost = (post: InstagramPost) => {
    setActivePost(post);
    setSlideIdx(0);
  };

  const filteredPosts = (feed?.posts || []).filter((p) => {
    if (mediaFilter === "video") return p.mediaType === "VIDEO" || p.isReel;
    if (mediaFilter === "image") return p.mediaType !== "VIDEO" && !p.isReel;
    return true;
  });

  const visiblePosts = limit ? filteredPosts.slice(0, limit) : filteredPosts;

  const activeMediaSlides = activePost
    ? activePost.children.length > 0
      ? activePost.children
      : [
          {
            id: activePost.id,
            mediaType: activePost.mediaType,
            mediaUrl: activePost.mediaUrl,
            thumbnailUrl: activePost.thumbnailUrl,
          },
        ]
    : [];

  return (
    <div>
      {showHeaderMeta && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 rounded-2xl border border-[#A020F0]/25 bg-[#110C1B]/75 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  feed?.connected
                    ? "bg-emerald-400 animate-pulse-dot"
                    : "bg-[#C76BFF] animate-pulse-dot"
                }`}
              />
              {feed?.connected
                ? `Otomatik Senkronize · ${
                    feed.provider === "behold" ? "Behold.so" : "Resmi Instagram API"
                  }`
                : "Demo Önizleme · Instagram Bağlı Değil"}
            </span>
            {feed?.username && (
              <a
                href={`https://instagram.com/${feed.username}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#C76BFF] hover:underline font-medium"
              >
                @{feed.username}
              </a>
            )}
            {feed?.lastSyncedAt && (
              <span className="text-[11px] text-[#8E7AA6]">
                Son kontrol:{" "}
                {new Date(feed.lastSyncedAt).toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 hover:border-[#C76BFF] text-xs font-semibold transition disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Şimdi Güncelle
            </button>
            {!feed?.connected && (
              <Link
                to="/admin?tab=instagram"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A020F0] hover:bg-[#9333EA] text-xs font-semibold text-white transition"
              >
                <Settings className="w-3.5 h-3.5" />
                Instagram Bağla
              </Link>
            )}
          </div>
        </div>
      )}

      {feed?.error && (
        <div className="mb-5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {feed.error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: limit || 6 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-2xl bg-[#110C1B] border border-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="text-center py-14 rounded-2xl border border-white/10 bg-[#110C1B]/50 text-sm text-[#B9A8CC]">
          Bu filtreye uygun Instagram gönderisi bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {visiblePosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => openPost(post)}
              className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10 hover:border-[#C76BFF] bg-[#110C1B] text-left transition-all duration-300 hover:shadow-[0_0_28px_rgba(160,32,240,0.32)]"
            >
              <img
                src={post.thumbnailUrl || post.mediaUrl}
                alt={post.caption || "Instagram Gönderisi"}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />

              {/* Media type badge */}
              {(post.mediaType === "VIDEO" || post.isReel) && (
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/65 backdrop-blur border border-white/25 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
                </div>
              )}
              {post.mediaType === "CAROUSEL_ALBUM" && (
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/65 backdrop-blur border border-white/25 flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5 text-white" />
                </div>
              )}

              {/* Hover caption overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#08060D]/95 via-[#08060D]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-end">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#C76BFF] mb-1">
                  <Instagram className="w-3.5 h-3.5" />
                  @{post.username}
                </div>
                <p className="text-xs text-white/95 line-clamp-3 leading-relaxed">
                  {post.caption}
                </p>
                <span className="text-[10px] text-[#B9A8CC] mt-2">
                  {formatDateTR(post.timestamp)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-[#C76BFF]/40 bg-[#0E0918] overflow-hidden grid md:grid-cols-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Kapat"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-[#A020F0] flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-3 bg-black relative flex items-center justify-center min-h-[280px] max-h-[75vh]">
              {activeMediaSlides[slideIdx]?.mediaType === "VIDEO" ? (
                <video
                  src={activeMediaSlides[slideIdx].mediaUrl}
                  poster={activeMediaSlides[slideIdx].thumbnailUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full max-h-[75vh] object-contain"
                />
              ) : (
                <img
                  src={
                    activeMediaSlides[slideIdx]?.mediaUrl ||
                    activeMediaSlides[slideIdx]?.thumbnailUrl
                  }
                  alt={activePost.caption}
                  className="w-full h-full max-h-[75vh] object-contain"
                />
              )}

              {activeMediaSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((i) =>
                        i === 0 ? activeMediaSlides.length - 1 : i - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-[#A020F0] flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((i) => (i + 1) % activeMediaSlides.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-[#A020F0] flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-black/65 text-[11px] font-semibold">
                    {slideIdx + 1} / {activeMediaSlides.length}
                  </div>
                </>
              )}
            </div>

            <div className="md:col-span-2 p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-white/10">
                  <div className="w-9 h-9 rounded-full bg-[#A020F0]/25 border border-[#C76BFF]/50 flex items-center justify-center">
                    <Instagram className="w-4 h-4 text-[#C76BFF]" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">@{activePost.username}</div>
                    <div className="text-[11px] text-[#8E7AA6]">
                      {formatDateTR(activePost.timestamp)}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-[#E2D6F3] leading-relaxed whitespace-pre-line">
                  {activePost.caption || "ATC Esports paylaşımı"}
                </p>
              </div>

              <a
                href={activePost.permalink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#A020F0] hover:bg-[#9333EA] text-xs font-semibold text-white transition"
              >
                <Instagram className="w-4 h-4" />
                Instagram'da Görüntüle
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
