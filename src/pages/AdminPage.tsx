import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Globe,
  Instagram,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Trophy,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import {
  fetchAdminConfig,
  refreshInstagramFeed,
  saveAdminConfig,
  testInstagram,
  uploadImageAsset,
} from "../lib/api";
import type {
  AdminSiteConfig,
  GameSlug,
  InstagramTestResponse,
  Player,
  SiteConfig,
  StaffMember,
  Tournament,
} from "../types/site";

interface Props {
  onConfigUpdated: (next: SiteConfig) => void;
}

type TabKey = "instagram" | "roster" | "tournaments" | "general";

export default function AdminPage({ onConfigUpdated }: Props) {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey) || "instagram";

  const [pinInput, setPinInput] = useState("");
  const [pin, setPin] = useState(() => sessionStorage.getItem("atc_admin_pin") || "");
  const [draft, setDraft] = useState<AdminSiteConfig | null>(null);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<GameSlug>("valorant");

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [testingIg, setTestingIg] = useState(false);
  const [igTestResult, setIgTestResult] = useState<InstagramTestResponse | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const tryLogin = async (candidatePin: string) => {
    setAuthError("");
    try {
      const cfg = await fetchAdminConfig(candidatePin);
      setPin(candidatePin);
      sessionStorage.setItem("atc_admin_pin", candidatePin);
      setDraft(cfg);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Giriş başarısız.");
    }
  };

  useEffect(() => {
    if (pin && !draft) {
      tryLogin(pin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4500);
  };

  const handleSave = async (andRefreshIg = false) => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await saveAdminConfig(pin, draft);
      setDraft(res.config);
      if (res.config.adminPin !== pin) {
        setPin(res.config.adminPin);
        sessionStorage.setItem("atc_admin_pin", res.config.adminPin);
      }
      onConfigUpdated(res.publicConfig);
      if (andRefreshIg) {
        await refreshInstagramFeed();
        flash("ok", "Kaydedildi ve Instagram akışı yenilendi!");
      } else {
        flash("ok", "Tüm değişiklikler kaydedildi.");
      }
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Kaydetme hatası.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestInstagram = async () => {
    if (!draft) return;
    setTestingIg(true);
    setIgTestResult(null);
    try {
      const result = await testInstagram(pin, {
        beholdFeedUrl: draft.instagram.beholdFeedUrl,
        accessToken: draft.instagram.accessToken,
        username: draft.instagram.username,
      });
      setIgTestResult(result);
    } catch (err) {
      setIgTestResult({
        ok: false,
        error: err instanceof Error ? err.message : "Test başarısız.",
      });
    } finally {
      setTestingIg(false);
    }
  };

  const handleUpload = async (
    file: File | undefined,
    key: string,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const res = await uploadImageAsset(pin, file);
      onDone(res.url);
      flash("ok", `Görsel yüklendi (${res.filename}). Kaydetmeyi unutma!`);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Yükleme başarısız.");
    } finally {
      setUploadingKey(null);
    }
  };

  // Locked screen
  if (!draft) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#A020F0]/40 bg-[#110C1B] p-8 shadow-[0_0_50px_rgba(160,32,240,0.2)]">
          <div className="w-14 h-14 rounded-full bg-[#A020F0]/20 border border-[#C76BFF]/40 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-6 h-6 text-[#C76BFF]" />
          </div>
          <h1 className="text-2xl font-extrabold text-center mb-2">
            ATC Yönetim Paneli
          </h1>
          <p className="text-xs text-[#B9A8CC] text-center mb-6 leading-relaxed">
            Instagram bağlantısı, kadro fotoğrafları ve turnuvaları buradan yönetebilirsiniz.
            <br />
            <span className="text-[#C76BFF] font-semibold">
              Varsayılan şifre: <code>atc2026</code>
            </span>
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              tryLogin(pinInput);
            }}
            className="space-y-4"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Yönetim şifresini girin (atc2026)"
              className="w-full rounded-xl bg-[#08060D] border border-white/15 focus:border-[#C76BFF] px-4 py-3 text-sm outline-none transition"
            />
            {authError && (
              <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-lg px-3 py-2">
                {authError}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#A020F0] to-[#7E22CE] hover:from-[#C76BFF] hover:to-[#9333EA] text-sm font-bold text-white transition"
            >
              Giriş Yap
            </button>
          </form>
        </div>
      </div>
    );
  }

  const branchIdx = draft.branches.findIndex((b) => b.slug === selectedBranchSlug);
  const currentBranch = draft.branches[branchIdx >= 0 ? branchIdx : 0];

  const updatePlayer = (pIdx: number, patch: Partial<Player>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const branches = prev.branches.map((b, bi) => {
        if (bi !== branchIdx) return b;
        const players = b.players.map((p, pi) => (pi === pIdx ? { ...p, ...patch } : p));
        return { ...b, players };
      });
      return { ...prev, branches };
    });
  };

  const addPlayer = () => {
    const newPlayer: Player = {
      id: `${currentBranch.slug}-${Date.now()}`,
      ign: "YENİ",
      fullName: "Oyuncu Adı",
      role: "Oyuncu",
      image: "/players/player-1.svg",
      country: "TR",
      signature: "",
      bio: "",
      socials: { instagram: "", twitter: "" },
    };
    setDraft((prev) => {
      if (!prev) return prev;
      const branches = prev.branches.map((b, bi) =>
        bi === branchIdx ? { ...b, players: [...b.players, newPlayer] } : b
      );
      return { ...prev, branches };
    });
  };

  const removePlayer = (pIdx: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const branches = prev.branches.map((b, bi) =>
        bi === branchIdx
          ? { ...b, players: b.players.filter((_, pi) => pi !== pIdx) }
          : b
      );
      return { ...prev, branches };
    });
  };

  const updateStaff = (sIdx: number, patch: Partial<StaffMember>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const branches = prev.branches.map((b, bi) => {
        if (bi !== branchIdx) return b;
        return {
          ...b,
          management: b.management.map((s, si) => (si === sIdx ? { ...s, ...patch } : s)),
        };
      });
      return { ...prev, branches };
    });
  };

  const addStaff = () => {
    const member: StaffMember = {
      id: `${currentBranch.slug}-st-${Date.now()}`,
      fullName: "Yönetici Adı",
      ign: "COACH",
      role: "Head Coach",
      image: "/players/coach-1.svg",
    };
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        branches: prev.branches.map((b, bi) =>
          bi === branchIdx ? { ...b, management: [...b.management, member] } : b
        ),
      };
    });
  };

  const removeStaff = (sIdx: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        branches: prev.branches.map((b, bi) =>
          bi === branchIdx
            ? { ...b, management: b.management.filter((_, si) => si !== sIdx) }
            : b
        ),
      };
    });
  };

  const updateTournament = (tIdx: number, patch: Partial<Tournament>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tournaments: prev.tournaments.map((t, ti) =>
          ti === tIdx ? { ...t, ...patch } : t
        ),
      };
    });
  };

  const addTournament = () => {
    const item: Tournament = {
      id: `trn-${Date.now()}`,
      game: "valorant",
      name: "Yeni Turnuva",
      organizer: "ATC Esports",
      status: "upcoming",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date().toISOString().slice(0, 10),
      prizePool: "₺50.000",
      format: "Bo3 · Single Elimination",
      placement: "Katılımcı",
      streamUrl: draft.org.socials.twitch || "",
      bracketUrl: "",
      matches: [],
    };
    setDraft((prev) => (prev ? { ...prev, tournaments: [item, ...prev.tournaments] } : prev));
  };

  const removeTournament = (tIdx: number) => {
    setDraft((prev) =>
      prev
        ? { ...prev, tournaments: prev.tournaments.filter((_, ti) => ti !== tIdx) }
        : prev
    );
  };

  return (
    <div className="pt-28 pb-20 min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-tactical font-bold tracking-[0.32em] text-[#C76BFF] uppercase">
            YÖNETİM MERKEZİ
          </span>
          <h1 className="text-3xl font-extrabold mt-1">Site Yönetim Paneli</h1>
        </div>
        <button
          type="button"
          onClick={() => handleSave(activeTab === "instagram")}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#A020F0] to-[#7E22CE] hover:from-[#C76BFF] hover:to-[#9333EA] text-sm font-bold text-white shadow-[0_0_24px_rgba(160,32,240,0.45)] transition disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? "Kaydediliyor..." : "Kaydet ve Yayınla"}
        </button>
      </div>

      {notice && (
        <div
          className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
            notice.type === "ok"
              ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
              : "bg-rose-500/15 border-rose-400/40 text-rose-200"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 shrink-0" />
          )}
          {notice.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-white/10 pb-4">
        {[
          { id: "instagram", label: "Instagram Otomatik Bağlantı", icon: Instagram },
          { id: "roster", label: "Kadro & Yönetim", icon: Users },
          { id: "tournaments", label: "Turnuvalar", icon: Trophy },
          { id: "general", label: "Genel & Sosyal Medya", icon: Globe },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as TabKey)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition ${
              activeTab === id
                ? "bg-[#A020F0] text-white shadow-[0_0_20px_rgba(160,32,240,0.4)]"
                : "bg-[#110C1B] text-[#B9A8CC] border border-white/10 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ================= TAB: INSTAGRAM ================= */}
      {activeTab === "instagram" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#A020F0]/35 bg-[#110C1B] p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold mb-1">
                Otomatik Instagram Senkronizasyonu
              </h2>
              <p className="text-xs text-[#B9A8CC]">
                Instagram'da paylaştığın her fotoğraf, albüm ve Reels otomatik olarak sitede yayınlanır.
                Aşağıdaki <strong>iki yöntemden birini</strong> doldurman yeterli (ikisini de girersen Behold.so öncelikli kullanılır).
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#D8C9EC]">
                  Instagram Kullanıcı Adı
                </span>
                <input
                  type="text"
                  value={draft.instagram.username}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      instagram: { ...draft.instagram, username: e.target.value },
                    })
                  }
                  placeholder="atcesports"
                  className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 focus:border-[#C76BFF] px-4 py-2.5 text-sm outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#D8C9EC]">
                  Otomatik Yenileme Süresi (dakika)
                </span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.instagram.syncIntervalMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      instagram: {
                        ...draft.instagram,
                        syncIntervalMinutes: Number(e.target.value) || 5,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 focus:border-[#C76BFF] px-4 py-2.5 text-sm outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#C76BFF]">
                Yöntem 1 (Önerilen · 2 Dakika): Behold.so JSON Feed URL
              </span>
              <input
                type="url"
                value={draft.instagram.beholdFeedUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    instagram: { ...draft.instagram, beholdFeedUrl: e.target.value },
                  })
                }
                placeholder="https://feeds.behold.so/XXXXXXXX"
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-[#A020F0]/45 focus:border-[#C76BFF] px-4 py-2.5 text-sm outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#D8C9EC]">
                Yöntem 2 (Resmi Meta API): Instagram Graph API Long-Lived Access Token
              </span>
              <input
                type="password"
                value={draft.instagram.accessToken}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    instagram: { ...draft.instagram, accessToken: e.target.value },
                  })
                }
                placeholder="IGQWRP..."
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 focus:border-[#C76BFF] px-4 py-2.5 text-sm outline-none"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTestInstagram}
                disabled={testingIg}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C76BFF]/50 bg-[#A020F0]/15 hover:bg-[#A020F0]/30 text-xs font-bold transition disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingIg ? "animate-spin" : ""}`} />
                Bağlantıyı Test Et
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A020F0] hover:bg-[#9333EA] text-xs font-bold transition"
              >
                <Save className="w-3.5 h-3.5" />
                Kaydet ve Senkronize Et
              </button>
            </div>

            {igTestResult && (
              <div
                className={`rounded-xl p-4 text-xs border ${
                  igTestResult.ok
                    ? "bg-emerald-500/10 border-emerald-400/40 text-emerald-200"
                    : "bg-rose-500/10 border-rose-400/40 text-rose-200"
                }`}
              >
                {igTestResult.ok ? (
                  <div>
                    <div className="font-bold text-sm mb-1">
                      ✅ Bağlantı başarılı! ({igTestResult.provider})
                    </div>
                    <div>
                      Hesap: <b>@{igTestResult.username}</b> · Çekilen gönderi:{" "}
                      <b>{igTestResult.postCount}</b>
                    </div>
                  </div>
                ) : (
                  <div>❌ {igTestResult.error}</div>
                )}
              </div>
            )}
          </div>

          {/* Step-by-step Turkish guides */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#C76BFF]/35 bg-[#0F0A1A] p-6">
              <div className="text-xs font-tactical font-bold tracking-[0.26em] text-[#C76BFF] uppercase mb-2">
                KOLAY KURULUM · ÜCRETSİZ
              </div>
              <h3 className="text-lg font-bold mb-3">
                Behold.so ile 2 Dakikada Bağla
              </h3>
              <ol className="text-xs text-[#C4B5D6] space-y-2.5 list-decimal list-inside leading-relaxed">
                <li>
                  <a
                    href="https://behold.so"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C76BFF] underline"
                  >
                    behold.so
                  </a>{" "}
                  sitesine ücretsiz üye ol.
                </li>
                <li>Instagram hesabını bağla (İşletme / İçerik Üreticisi önerilir).</li>
                <li>
                  <b>Feeds → Add New Feed → JSON</b> seçeneğini oluştur.
                </li>
                <li>Verilen <code>https://feeds.behold.so/...</code> linkini yukarıya yapıştır.</li>
                <li>
                  <b>Bağlantıyı Test Et → Kaydet ve Senkronize Et</b> butonuna bas. Artık her paylaşımın otomatik sitede çıkar!
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#0F0A1A] p-6">
              <div className="text-xs font-tactical font-bold tracking-[0.26em] text-[#9D89B8] uppercase mb-2">
                GELİŞMİŞ · RESMİ API
              </div>
              <h3 className="text-lg font-bold mb-3">
                Meta Instagram Graph API ile Bağla
              </h3>
              <ol className="text-xs text-[#C4B5D6] space-y-2.5 list-decimal list-inside leading-relaxed">
                <li>
                  <a
                    href="https://developers.facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C76BFF] underline"
                  >
                    developers.facebook.com
                  </a>{" "}
                  üzerinden bir uygulama oluştur.
                </li>
                <li>Instagram API (Business / Creator login) ürününü ekle.</li>
                <li>
                  Uzun ömürlü (60 günlük) <b>User Access Token</b> oluştur.
                </li>
                <li>Token'ı yukarıdaki <b>Yöntem 2</b> alanına yapıştır ve test et.</li>
                <li>İstersen aynı değerleri sunucu <code>.env</code> dosyasına da girebilirsin.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: ROSTER ================= */}
      {activeTab === "roster" && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex gap-2 p-1 rounded-full border border-[#A020F0]/35 bg-[#110C1B]">
              {draft.branches.map((b) => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={() => setSelectedBranchSlug(b.slug)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition ${
                    b.slug === selectedBranchSlug
                      ? "bg-[#A020F0] text-white"
                      : "text-[#B9A8CC] hover:text-white"
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={addPlayer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A020F0]/20 hover:bg-[#A020F0] border border-[#C76BFF]/40 text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              Oyuncu Ekle
            </button>
          </div>

          <div className="grid gap-4">
            {currentBranch.players.map((p, idx) => (
              <div
                key={p.id}
                className="rounded-2xl border border-white/15 bg-[#110C1B] p-5 grid md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-2 flex flex-col items-center gap-2">
                  <div className="w-24 h-28 rounded-xl bg-[#08060D] border border-[#A020F0]/30 flex items-end justify-center overflow-hidden p-1">
                    <img
                      src={p.image}
                      alt={p.ign}
                      className="h-full object-contain object-bottom"
                    />
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-[#C76BFF] hover:text-white transition">
                    <Upload className="w-3 h-3" />
                    {uploadingKey === p.id ? "Yükleniyor..." : "PNG Yükle"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUpload(e.target.files?.[0], p.id, (url) =>
                          updatePlayer(idx, { image: url })
                        )
                      }
                    />
                  </label>
                </div>

                <div className="md:col-span-9 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <input
                    value={p.ign}
                    onChange={(e) => updatePlayer(idx, { ign: e.target.value })}
                    placeholder="Nick (IGN)"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={p.fullName}
                    onChange={(e) => updatePlayer(idx, { fullName: e.target.value })}
                    placeholder="Gerçek Ad Soyad"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={p.role}
                    onChange={(e) => updatePlayer(idx, { role: e.target.value })}
                    placeholder="Rol (Duelist, IGL...)"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={p.signature}
                    onChange={(e) => updatePlayer(idx, { signature: e.target.value })}
                    placeholder="İmza Ajan / Silah / Kahraman"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={p.bio}
                    onChange={(e) => updatePlayer(idx, { bio: e.target.value })}
                    placeholder="Kısa biyografi"
                    className="sm:col-span-2 rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                </div>

                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removePlayer(idx)}
                    aria-label="Oyuncuyu Sil"
                    className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Management Staff */}
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Takım Yönetimi ({currentBranch.name})</h3>
              <button
                type="button"
                onClick={addStaff}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 hover:border-[#C76BFF] text-xs font-bold transition"
              >
                <Plus className="w-4 h-4" />
                Yönetici Ekle
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentBranch.management.map((s, idx) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-white/15 bg-[#110C1B] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={s.image}
                        alt={s.fullName}
                        className="w-12 h-12 rounded-lg object-cover border border-white/15"
                      />
                      <label className="cursor-pointer text-[11px] font-semibold text-[#C76BFF] hover:text-white">
                        {uploadingKey === s.id ? "..." : "Foto Yükle"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUpload(e.target.files?.[0], s.id, (url) =>
                              updateStaff(idx, { image: url })
                            )
                          }
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStaff(idx)}
                      className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    value={s.fullName}
                    onChange={(e) => updateStaff(idx, { fullName: e.target.value })}
                    placeholder="Ad Soyad"
                    className="w-full rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={s.ign}
                    onChange={(e) => updateStaff(idx, { ign: e.target.value })}
                    placeholder="Nick"
                    className="w-full rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={s.role}
                    onChange={(e) => updateStaff(idx, { role: e.target.value })}
                    placeholder="Görev (Head Coach...)"
                    className="w-full rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: TOURNAMENTS ================= */}
      {activeTab === "tournaments" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addTournament}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#A020F0]/20 hover:bg-[#A020F0] border border-[#C76BFF]/40 text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              Turnuva Ekle
            </button>
          </div>

          {draft.tournaments.map((t, idx) => (
            <div
              key={t.id}
              className="rounded-2xl border border-white/15 bg-[#110C1B] p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
                  <input
                    value={t.name}
                    onChange={(e) => updateTournament(idx, { name: e.target.value })}
                    placeholder="Turnuva Adı"
                    className="lg:col-span-2 rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  />
                  <select
                    value={t.game}
                    onChange={(e) =>
                      updateTournament(idx, { game: e.target.value as GameSlug })
                    }
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  >
                    <option value="valorant">VALORANT</option>
                    <option value="pubg">PUBG</option>
                    <option value="mlbb">MOBILE LEGENDS</option>
                  </select>
                  <select
                    value={t.status}
                    onChange={(e) =>
                      updateTournament(idx, {
                        status: e.target.value as Tournament["status"],
                      })
                    }
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-sm outline-none focus:border-[#C76BFF]"
                  >
                    <option value="live">Canlı</option>
                    <option value="upcoming">Yaklaşan</option>
                    <option value="completed">Tamamlandı</option>
                  </select>
                  <input
                    value={t.prizePool}
                    onChange={(e) => updateTournament(idx, { prizePool: e.target.value })}
                    placeholder="Ödül Havuzu"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={t.placement}
                    onChange={(e) => updateTournament(idx, { placement: e.target.value })}
                    placeholder="Derece / Durum"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    type="date"
                    value={t.startDate}
                    onChange={(e) => updateTournament(idx, { startDate: e.target.value })}
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                  <input
                    value={t.streamUrl}
                    onChange={(e) => updateTournament(idx, { streamUrl: e.target.value })}
                    placeholder="Yayın Linki"
                    className="rounded-lg bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeTournament(idx)}
                  className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB: GENERAL ================= */}
      {activeTab === "general" && (
        <div className="rounded-2xl border border-[#A020F0]/30 bg-[#110C1B] p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#D8C9EC]">Takım Adı</span>
              <input
                value={draft.org.name}
                onChange={(e) =>
                  setDraft({ ...draft, org: { ...draft.org, name: e.target.value } })
                }
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-[#C76BFF]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#D8C9EC]">Hashtag</span>
              <input
                value={draft.org.hashtag}
                onChange={(e) =>
                  setDraft({ ...draft, org: { ...draft.org, hashtag: e.target.value } })
                }
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-[#C76BFF]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#D8C9EC]">Slogan</span>
              <input
                value={draft.org.slogan}
                onChange={(e) =>
                  setDraft({ ...draft, org: { ...draft.org, slogan: e.target.value } })
                }
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-[#C76BFF]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#D8C9EC]">
                Yönetim Paneli Şifresi (min 4 karakter)
              </span>
              <input
                value={draft.adminPin}
                onChange={(e) => setDraft({ ...draft, adminPin: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-[#C76BFF]"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#D8C9EC]">Hakkımızda Açıklaması</span>
            <textarea
              rows={3}
              value={draft.org.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  org: { ...draft.org, description: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-[#C76BFF]"
            />
          </label>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {(["instagram", "twitter", "twitch", "youtube", "discord", "tiktok"] as const).map(
              (net) => (
                <label key={net} className="block">
                  <span className="text-xs font-semibold text-[#D8C9EC] uppercase">
                    {net}
                  </span>
                  <input
                    value={draft.org.socials[net] || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        org: {
                          ...draft.org,
                          socials: { ...draft.org.socials, [net]: e.target.value },
                        },
                      })
                    }
                    className="mt-1.5 w-full rounded-xl bg-[#08060D] border border-white/15 px-3 py-2 text-xs outline-none focus:border-[#C76BFF]"
                  />
                </label>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
