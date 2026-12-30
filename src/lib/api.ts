import type {
  AdminSiteConfig,
  InstagramFeedResponse,
  InstagramTestResponse,
  SiteConfig,
} from "../types/site";

export async function fetchPublicConfig(): Promise<SiteConfig> {
  const res = await fetch("/api/config");
  if (!res.ok) throw new Error("Site ayarları yüklenemedi.");
  return res.json();
}

export async function fetchInstagramFeed(): Promise<InstagramFeedResponse> {
  const res = await fetch("/api/instagram");
  if (!res.ok) throw new Error("Instagram akışı alınamadı.");
  return res.json();
}

export async function refreshInstagramFeed(): Promise<InstagramFeedResponse> {
  const res = await fetch("/api/instagram/refresh", { method: "POST" });
  if (!res.ok) throw new Error("Instagram yenileme başarısız.");
  return res.json();
}

export async function fetchAdminConfig(pin: string): Promise<AdminSiteConfig> {
  const res = await fetch("/api/admin/config", {
    headers: { "x-admin-pin": pin },
  });
  if (res.status === 401) throw new Error("Geçersiz şifre (PIN).");
  if (!res.ok) throw new Error("Yönetim ayarları alınamadı.");
  return res.json();
}

export async function saveAdminConfig(
  pin: string,
  payload: AdminSiteConfig
): Promise<{ ok: boolean; config: AdminSiteConfig; publicConfig: SiteConfig }> {
  const res = await fetch("/api/admin/config", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-pin": pin,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Kaydedilemedi.");
  return data;
}

export async function testInstagram(
  pin: string,
  payload: { beholdFeedUrl: string; accessToken: string; username: string }
): Promise<InstagramTestResponse> {
  const res = await fetch("/api/admin/instagram/test", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-pin": pin,
    },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function uploadImageAsset(
  pin: string,
  file: File
): Promise<{ url: string; filename: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-pin": pin,
    },
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Görsel yüklenemedi.");
  return data;
}
