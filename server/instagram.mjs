const DEMO_POSTS = [
  {
    id: "demo-1",
    mediaType: "IMAGE",
    mediaUrl: "/demo/ig-arena.svg",
    thumbnailUrl: "/demo/ig-arena.svg",
    caption: "Sahne hazır, ışıklar mor. Bu akşam ATC Winter Clash üst grup finalinde buluşuyoruz! #ATCWIN #VALORANT",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-12-30T14:20:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
  {
    id: "demo-2",
    mediaType: "IMAGE",
    mediaUrl: "/demo/ig-matchday.svg",
    thumbnailUrl: "/demo/ig-matchday.svg",
    caption: "MAÇ GÜNÜ | Ekipmanlar hazır, odak tam. Bugün MLBB ve VALORANT kadrolarımız sahnede! #ATCESPORTS",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-12-29T11:05:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
  {
    id: "demo-3",
    mediaType: "IMAGE",
    mediaUrl: "/brand/atc-logo.png",
    thumbnailUrl: "/brand/atc-logo.png",
    caption: "Yeni sezon, yeni hedefler, aynı tutku. VALORANT, PUBG ve Mobile Legends branşlarımızla 2027'ye damga vurmaya geliyoruz. #ATCWIN",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-12-27T18:45:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
  {
    id: "demo-4",
    mediaType: "IMAGE",
    mediaUrl: "/demo/ig-arena.svg",
    thumbnailUrl: "/demo/ig-arena.svg",
    caption: "Grup aşamasını namağlup (3-0) tamamlayan MLBB kadromuzu tebrik ediyoruz! Playoff'ta hedef kupa. #MLBB #ATCWIN",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-12-26T20:30:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
  {
    id: "demo-5",
    mediaType: "IMAGE",
    mediaUrl: "/demo/ig-matchday.svg",
    thumbnailUrl: "/demo/ig-matchday.svg",
    caption: "PUBG Anatolia Masters Sezon 4 davetini aldık! Çember kapanmadan önce hazır olun. #PUBG #ATCWIN",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-12-23T15:10:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
  {
    id: "demo-6",
    mediaType: "IMAGE",
    mediaUrl: "/demo/ig-trophy.svg",
    thumbnailUrl: "/demo/ig-trophy.svg",
    caption: "Purple Arena Invitational #7 ŞAMPİYONUYUZ! Destekleyen herkese sonsuz teşekkürler. #ATCWIN",
    permalink: "https://instagram.com/atcesports",
    timestamp: "2026-11-24T22:00:00.000Z",
    username: "atcesports",
    isReel: false,
    children: [],
  },
];

let cache = {
  key: "",
  fetchedAt: 0,
  payload: null,
};

export function clearInstagramCache() {
  cache = { key: "", fetchedAt: 0, payload: null };
}

function normalizeMediaType(raw) {
  const upper = String(raw || "IMAGE").toUpperCase();
  if (upper.includes("VIDEO") || upper.includes("REEL")) return "VIDEO";
  if (upper.includes("CAROUSEL")) return "CAROUSEL_ALBUM";
  return "IMAGE";
}

function normalizeBeholdPost(item, fallbackUsername) {
  const mediaType = normalizeMediaType(item.mediaType || item.media_type);
  const sizes = item.sizes || {};
  const bestImg =
    sizes.large?.mediaUrl ||
    sizes.medium?.mediaUrl ||
    item.thumbnailUrl ||
    item.thumbnail_url ||
    item.mediaUrl ||
    item.media_url ||
    "";
  const videoUrl = item.mediaUrl || item.media_url || "";
  const childrenRaw = Array.isArray(item.children) ? item.children : [];
  const children = childrenRaw.map((c, idx) => ({
    id: String(c.id || `${item.id}-c-${idx}`),
    mediaType: normalizeMediaType(c.mediaType || c.media_type),
    mediaUrl: c.mediaUrl || c.media_url || "",
    thumbnailUrl:
      c.sizes?.large?.mediaUrl ||
      c.sizes?.medium?.mediaUrl ||
      c.thumbnailUrl ||
      c.thumbnail_url ||
      c.mediaUrl ||
      c.media_url ||
      "",
  }));

  return {
    id: String(item.id || item.permalink || Math.random()),
    mediaType,
    mediaUrl: mediaType === "VIDEO" ? videoUrl : bestImg,
    thumbnailUrl:
      mediaType === "VIDEO"
        ? item.thumbnailUrl || item.thumbnail_url || sizes.large?.mediaUrl || bestImg
        : bestImg,
    caption: item.caption || item.prunedCaption || "",
    permalink: item.permalink || `https://instagram.com/${fallbackUsername}`,
    timestamp: item.timestamp || new Date().toISOString(),
    username: item.username || fallbackUsername,
    isReel: Boolean(item.isReel || mediaType === "VIDEO"),
    children,
  };
}

function normalizeGraphPost(item, fallbackUsername) {
  const mediaType = normalizeMediaType(item.media_type);
  const childrenRaw = item.children?.data || [];
  const children = childrenRaw.map((c, idx) => ({
    id: String(c.id || `${item.id}-c-${idx}`),
    mediaType: normalizeMediaType(c.media_type),
    mediaUrl: c.media_url || "",
    thumbnailUrl: c.thumbnail_url || c.media_url || "",
  }));

  return {
    id: String(item.id),
    mediaType,
    mediaUrl: item.media_url || "",
    thumbnailUrl: item.thumbnail_url || item.media_url || "",
    caption: item.caption || "",
    permalink: item.permalink || `https://instagram.com/${fallbackUsername}`,
    timestamp: item.timestamp || new Date().toISOString(),
    username: item.username || fallbackUsername,
    isReel: mediaType === "VIDEO",
    children,
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status}: ${txt.slice(0, 180) || res.statusText}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function getEffectiveInstagramSettings(config) {
  const ig = config?.instagram || {};
  return {
    username: (ig.username || "atcesports").replace(/^@/, ""),
    beholdFeedUrl: (ig.beholdFeedUrl || process.env.BEHOLD_FEED_URL || "").trim(),
    accessToken: (ig.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || "").trim(),
    syncIntervalMinutes: Math.max(1, Number(ig.syncIntervalMinutes) || 5),
    maxPosts: Math.min(30, Math.max(3, Number(ig.maxPosts) || 12)),
  };
}

export async function fetchInstagramFeed(config, { forceRefresh = false } = {}) {
  const settings = getEffectiveInstagramSettings(config);
  const ttlMs = settings.syncIntervalMinutes * 60 * 1000;
  const cacheKey = `${settings.beholdFeedUrl}|${settings.accessToken.slice(-6)}|${settings.username}|${settings.maxPosts}`;
  const now = Date.now();

  if (
    !forceRefresh &&
    cache.payload &&
    cache.key === cacheKey &&
    now - cache.fetchedAt < ttlMs
  ) {
    const nextSyncInSeconds = Math.max(0, Math.ceil((ttlMs - (now - cache.fetchedAt)) / 1000));
    return { ...cache.payload, nextSyncInSeconds };
  }

  // Priority 1: Behold.so JSON Feed
  if (settings.beholdFeedUrl) {
    try {
      const raw = await fetchJsonWithTimeout(settings.beholdFeedUrl);
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.posts) ? raw.posts : [];
      const posts = list
        .slice(0, settings.maxPosts)
        .map((p) => normalizeBeholdPost(p, settings.username));
      const payload = {
        mode: "live",
        provider: "behold",
        connected: true,
        username: raw?.username || posts[0]?.username || settings.username,
        lastSyncedAt: new Date(now).toISOString(),
        nextSyncInSeconds: Math.ceil(ttlMs / 1000),
        posts,
      };
      cache = { key: cacheKey, fetchedAt: now, payload };
      return payload;
    } catch (err) {
      if (cache.payload && cache.payload.connected) {
        return {
          ...cache.payload,
          nextSyncInSeconds: 60,
          error: `Behold.so yenileme hatası (önbellek gösteriliyor): ${err.message}`,
        };
      }
      return {
        mode: "demo",
        provider: "behold",
        connected: false,
        username: settings.username,
        lastSyncedAt: new Date(now).toISOString(),
        nextSyncInSeconds: Math.ceil(ttlMs / 1000),
        posts: DEMO_POSTS.map((p) => ({
          ...p,
          username: settings.username,
          permalink: `https://instagram.com/${settings.username}`,
        })),
        error: `Behold.so bağlantı hatası: ${err.message}`,
      };
    }
  }

  // Priority 2: Official Meta Instagram Graph API
  if (settings.accessToken) {
    try {
      const url =
        `https://graph.instagram.com/me/media` +
        `?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username,children{id,media_type,media_url,thumbnail_url}` +
        `&limit=${settings.maxPosts}` +
        `&access_token=${encodeURIComponent(settings.accessToken)}`;
      const raw = await fetchJsonWithTimeout(url);
      const list = Array.isArray(raw?.data) ? raw.data : [];
      const posts = list.map((p) => normalizeGraphPost(p, settings.username));
      const payload = {
        mode: "live",
        provider: "graph",
        connected: true,
        username: posts[0]?.username || settings.username,
        lastSyncedAt: new Date(now).toISOString(),
        nextSyncInSeconds: Math.ceil(ttlMs / 1000),
        posts,
      };
      cache = { key: cacheKey, fetchedAt: now, payload };
      return payload;
    } catch (err) {
      if (cache.payload && cache.payload.connected) {
        return {
          ...cache.payload,
          nextSyncInSeconds: 60,
          error: `Instagram Graph API yenileme hatası (önbellek gösteriliyor): ${err.message}`,
        };
      }
      return {
        mode: "demo",
        provider: "graph",
        connected: false,
        username: settings.username,
        lastSyncedAt: new Date(now).toISOString(),
        nextSyncInSeconds: Math.ceil(ttlMs / 1000),
        posts: DEMO_POSTS.map((p) => ({
          ...p,
          username: settings.username,
          permalink: `https://instagram.com/${settings.username}`,
        })),
        error: `Instagram Graph API hatası: ${err.message}`,
      };
    }
  }

  // Priority 3: Demo fallback
  const payload = {
    mode: "demo",
    provider: "demo",
    connected: false,
    username: settings.username,
    lastSyncedAt: new Date(now).toISOString(),
    nextSyncInSeconds: Math.ceil(ttlMs / 1000),
    posts: DEMO_POSTS.map((p) => ({
      ...p,
      username: settings.username,
      permalink: `https://instagram.com/${settings.username}`,
    })),
  };
  cache = { key: cacheKey, fetchedAt: now, payload };
  return payload;
}

export async function testInstagramConnection({ beholdFeedUrl = "", accessToken = "", username = "atcesports" }) {
  const cleanUrl = beholdFeedUrl.trim();
  const cleanToken = accessToken.trim();
  const cleanUser = username.replace(/^@/, "") || "atcesports";

  if (!cleanUrl && !cleanToken) {
    return {
      ok: false,
      provider: "none",
      error: "Test için bir Behold.so Feed URL veya Instagram Graph API Token girin.",
    };
  }

  if (cleanUrl) {
    try {
      const raw = await fetchJsonWithTimeout(cleanUrl);
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.posts) ? raw.posts : [];
      if (!Array.isArray(raw) && !Array.isArray(raw?.posts)) {
        return {
          ok: false,
          provider: "behold",
          error: "URL geçerli JSON döndürdü ancak 'posts' dizisi bulunamadı.",
        };
      }
      const samplePost = list[0] ? normalizeBeholdPost(list[0], cleanUser) : null;
      return {
        ok: true,
        provider: "behold",
        postCount: list.length,
        username: raw?.username || samplePost?.username || cleanUser,
        samplePost,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "behold",
        error: `Behold.so bağlantısı başarısız: ${err.message}`,
      };
    }
  }

  try {
    const url =
      `https://graph.instagram.com/me/media` +
      `?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,username` +
      `&limit=6&access_token=${encodeURIComponent(cleanToken)}`;
    const raw = await fetchJsonWithTimeout(url);
    const list = Array.isArray(raw?.data) ? raw.data : [];
    const samplePost = list[0] ? normalizeGraphPost(list[0], cleanUser) : null;
    return {
      ok: true,
      provider: "graph",
      postCount: list.length,
      username: samplePost?.username || cleanUser,
      samplePost,
    };
  } catch (err) {
    return {
      ok: false,
      provider: "graph",
      error: `Instagram Graph API bağlantısı başarısız: ${err.message}`,
    };
  }
}
