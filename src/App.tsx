import { useCallback, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import { fetchPublicConfig } from "./lib/api";
import AdminPage from "./pages/AdminPage";
import HomePage from "./pages/HomePage";
import MediaPage from "./pages/MediaPage";
import TeamPage from "./pages/TeamPage";
import TournamentsPage from "./pages/TournamentsPage";
import type { SiteConfig } from "./types/site";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchPublicConfig();
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bağlantı hatası.");
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  if (error && !config) {
    return (
      <div className="min-h-screen bg-[#08060D] flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#A020F0]/40 bg-[#110C1B] p-8 shadow-atc-glow">
          <img
            src="/brand/atc-logo.png"
            alt="ATC ESPORTS"
            className="w-24 mx-auto mb-5 drop-shadow-[0_0_24px_rgba(160,32,240,0.6)]"
          />
          <h1 className="text-xl font-bold mb-2">Sunucuya ulaşılamadı</h1>
          <p className="text-sm text-[#B9A8CC] mb-6">{error}</p>
          <button
            onClick={loadConfig}
            className="px-6 py-2.5 rounded-full bg-[#A020F0] hover:bg-[#9333EA] text-sm font-semibold transition"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen bg-[#08060D] flex flex-col items-center justify-center gap-5">
        <img
          src="/brand/atc-logo.png"
          alt="ATC ESPORTS"
          className="w-24 animate-pulse drop-shadow-[0_0_28px_rgba(160,32,240,0.75)]"
        />
        <div className="text-xs font-tactical tracking-[0.35em] text-[#C76BFF] uppercase">
          ATC ESPORTS YÜKLENİYOR...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#08060D] text-white">
      <ScrollToTop />
      <Navbar config={config} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage config={config} />} />
          <Route path="/takim/:branch" element={<TeamPage config={config} />} />
          <Route path="/turnuvalar" element={<TournamentsPage config={config} />} />
          <Route path="/medya" element={<MediaPage config={config} />} />
          <Route
            path="/admin"
            element={<AdminPage onConfigUpdated={(next) => setConfig(next)} />}
          />
          <Route path="*" element={<HomePage config={config} />} />
        </Routes>
      </main>
      <Footer config={config} />
    </div>
  );
}
