import fs from "node:fs";
import path from "node:path";
import express from "express";
import {
  clearInstagramCache,
  fetchInstagramFeed,
  testInstagramConnection,
} from "./instagram.mjs";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.resolve(".");
const SEED_CONFIG_PATH = path.join(ROOT, "data", "site-config.json");
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT, "data");
const CONFIG_PATH = path.join(DATA_DIR, "site-config.json");
const UPLOADS_DIR = process.env.DATA_DIR
  ? path.join(DATA_DIR, "uploads")
  : path.join(ROOT, "public", "uploads");
const DIST_DIR = path.join(ROOT, "dist");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

if (!fs.existsSync(CONFIG_PATH) && fs.existsSync(SEED_CONFIG_PATH)) {
  fs.copyFileSync(SEED_CONFIG_PATH, CONFIG_PATH);
}

app.use(express.json({ limit: "15mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "atc-esports-web" });
});

function readConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeConfig(nextConfig) {
  const tmpPath = `${CONFIG_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextConfig, null, 2), "utf-8");
  fs.renameSync(tmpPath, CONFIG_PATH);
}

function maskToken(token) {
  if (!token || typeof token !== "string") return "";
  if (token.length <= 6) return "••••••";
  return `••••${token.slice(-4)}`;
}

function sanitizeConfigForPublic(cfg) {
  const { adminPin, ...rest } = cfg;
  const ig = rest.instagram || {};
  return {
    ...rest,
    instagram: {
      username: ig.username || "atcesports",
      mode: ig.mode || "auto",
      syncIntervalMinutes: Number(ig.syncIntervalMinutes) || 5,
      maxPosts: Number(ig.maxPosts) || 12,
      hasBeholdUrl: Boolean((ig.beholdFeedUrl || process.env.BEHOLD_FEED_URL || "").trim()),
      hasAccessToken: Boolean((ig.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || "").trim()),
      maskedToken: maskToken(ig.accessToken || ""),
    },
  };
}

function requireAdminPin(req, res, next) {
  try {
    const cfg = readConfig();
    const expected = String(cfg.adminPin || "atc2026");
    const provided = String(req.headers["x-admin-pin"] || "");
    if (!expected || provided === expected) {
      return next();
    }
    return res.status(401).json({ error: "Geçersiz yönetim şifresi (PIN)." });
  } catch (err) {
    return res.status(500).json({ error: "Ayar dosyası okunamadı." });
  }
}

// Public config
app.get("/api/config", (_req, res) => {
  try {
    const cfg = readConfig();
    res.json(sanitizeConfigForPublic(cfg));
  } catch (err) {
    res.status(500).json({ error: "Konfigürasyon okunamadı: " + err.message });
  }
});

// Admin config (PIN protected)
app.get("/api/admin/config", requireAdminPin, (_req, res) => {
  try {
    const cfg = readConfig();
    res.json(cfg);
  } catch (err) {
    res.status(500).json({ error: "Admin konfigürasyon okunamadı." });
  }
});

// Save admin config
app.put("/api/admin/config", requireAdminPin, (req, res) => {
  try {
    const current = readConfig();
    const incoming = req.body;
    if (!incoming || typeof incoming !== "object") {
      return res.status(400).json({ error: "Geçersiz veri gövdesi." });
    }

    const updated = {
      adminPin:
        typeof incoming.adminPin === "string" && incoming.adminPin.trim().length >= 4
          ? incoming.adminPin.trim()
          : current.adminPin,
      org: incoming.org || current.org,
      instagram: {
        ...current.instagram,
        ...(incoming.instagram || {}),
      },
      branches: Array.isArray(incoming.branches) ? incoming.branches : current.branches,
      tournaments: Array.isArray(incoming.tournaments) ? incoming.tournaments : current.tournaments,
    };

    const igChanged =
      JSON.stringify(current.instagram) !== JSON.stringify(updated.instagram);
    writeConfig(updated);
    if (igChanged) {
      clearInstagramCache();
    }

    res.json({
      ok: true,
      config: updated,
      publicConfig: sanitizeConfigForPublic(updated),
    });
  } catch (err) {
    res.status(500).json({ error: "Kaydetme hatası: " + err.message });
  }
});

// Public Instagram feed
app.get("/api/instagram", async (_req, res) => {
  try {
    const cfg = readConfig();
    const feed = await fetchInstagramFeed(cfg);
    res.json(feed);
  } catch (err) {
    res.status(500).json({ error: "Instagram akışı alınamadı: " + err.message });
  }
});

// Manual refresh
app.post("/api/instagram/refresh", async (_req, res) => {
  try {
    const cfg = readConfig();
    const feed = await fetchInstagramFeed(cfg, { forceRefresh: true });
    res.json(feed);
  } catch (err) {
    res.status(500).json({ error: "Instagram yenileme hatası: " + err.message });
  }
});

// Test Instagram connection before saving
app.post("/api/admin/instagram/test", requireAdminPin, async (req, res) => {
  try {
    const { beholdFeedUrl = "", accessToken = "", username = "atcesports" } = req.body || {};
    const result = await testInstagramConnection({ beholdFeedUrl, accessToken, username });
    res.json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Image upload (base64 dataUrl)
app.post("/api/admin/upload", requireAdminPin, (req, res) => {
  try {
    const { filename = "image.png", dataUrl = "" } = req.body || {};
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ error: "Sadece PNG, JPG veya WEBP görsel yüklenebilir." });
    }
    const mime = match[1];
    const ext = mime === "image/jpeg" || mime === "image/jpg" ? "jpg" : mime.split("/")[1];
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: "Görsel boyutu en fazla 10 MB olabilir." });
    }

    const base = path
      .basename(String(filename), path.extname(String(filename)))
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .slice(0, 40) || "asset";
    const finalName = `${Date.now()}-${base}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, finalName);
    fs.writeFileSync(targetPath, buffer);

    res.json({ url: `/uploads/${finalName}`, filename: finalName });
  } catch (err) {
    res.status(500).json({ error: "Yükleme hatası: " + err.message });
  }
});

// Static uploads
app.use("/uploads", express.static(UPLOADS_DIR));

// Static production frontend
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
      return res.status(404).json({ error: "Bulunamadı." });
    }
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

// Background Instagram auto-sync poller
setInterval(async () => {
  try {
    const cfg = readConfig();
    const hasLiveSource =
      Boolean((cfg?.instagram?.beholdFeedUrl || process.env.BEHOLD_FEED_URL || "").trim()) ||
      Boolean((cfg?.instagram?.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || "").trim());
    if (hasLiveSource) {
      await fetchInstagramFeed(cfg);
    }
  } catch {
    // Keep poller alive on transient errors
  }
}, 60 * 1000);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ATC ESPORTS server running at http://0.0.0.0:${PORT}`);
});
