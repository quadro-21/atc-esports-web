export type GameSlug = "valorant" | "pubg" | "mlbb";

export interface OrgStat {
  label: string;
  value: string;
}

export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  twitch?: string;
  youtube?: string;
  discord?: string;
  tiktok?: string;
}

export interface OrgInfo {
  name: string;
  shortName: string;
  hashtag: string;
  slogan: string;
  subSlogan: string;
  description: string;
  logoUrl: string;
  foundedYear: number;
  location: string;
  email: string;
  stats: OrgStat[];
  socials: SocialLinks;
}

export interface InstagramPublicSettings {
  username: string;
  mode: string;
  syncIntervalMinutes: number;
  maxPosts: number;
  hasBeholdUrl: boolean;
  hasAccessToken: boolean;
  maskedToken: string;
}

export interface InstagramAdminSettings {
  username: string;
  mode: string;
  beholdFeedUrl: string;
  accessToken: string;
  syncIntervalMinutes: number;
  maxPosts: number;
}

export interface Player {
  id: string;
  ign: string;
  fullName: string;
  role: string;
  image: string;
  country: string;
  signature: string;
  bio: string;
  socials?: {
    instagram?: string;
    twitter?: string;
  };
}

export interface StaffMember {
  id: string;
  fullName: string;
  ign: string;
  role: string;
  image: string;
}

export interface Branch {
  slug: GameSlug;
  name: string;
  displayTitle: string;
  tagline: string;
  active: boolean;
  players: Player[];
  management: StaffMember[];
}

export interface TournamentMatch {
  opponent: string;
  scoreUs: number;
  scoreThem: number;
  mapOrStage: string;
  result: "win" | "loss" | "upcoming";
  date: string;
}

export type TournamentStatus = "live" | "upcoming" | "completed";

export interface Tournament {
  id: string;
  game: GameSlug;
  name: string;
  organizer: string;
  status: TournamentStatus;
  startDate: string;
  endDate: string;
  prizePool: string;
  format: string;
  placement: string;
  streamUrl: string;
  bracketUrl: string;
  matches: TournamentMatch[];
}

export interface SiteConfig {
  org: OrgInfo;
  instagram: InstagramPublicSettings;
  branches: Branch[];
  tournaments: Tournament[];
}

export interface AdminSiteConfig {
  adminPin: string;
  org: OrgInfo;
  instagram: InstagramAdminSettings;
  branches: Branch[];
  tournaments: Tournament[];
}

export interface InstagramChild {
  id: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaUrl: string;
  thumbnailUrl: string;
}

export interface InstagramPost {
  id: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaUrl: string;
  thumbnailUrl: string;
  caption: string;
  permalink: string;
  timestamp: string;
  username: string;
  isReel: boolean;
  children: InstagramChild[];
}

export interface InstagramFeedResponse {
  mode: "live" | "demo";
  provider: "behold" | "graph" | "demo";
  connected: boolean;
  username: string;
  lastSyncedAt: string;
  nextSyncInSeconds: number;
  posts: InstagramPost[];
  error?: string;
}

export interface InstagramTestResponse {
  ok: boolean;
  provider?: string;
  postCount?: number;
  username?: string;
  samplePost?: InstagramPost | null;
  error?: string;
}
