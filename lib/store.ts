export type AffiliateLink = {
  id: string;
  name: string;
  destination: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
  source?: string;
  medium?: string;
  campaign?: string;
  tags?: string[];
  active?: boolean;
};

export type DigitalProduct = {
  id: string;
  name: string;
  description: string;
  price: string;
  type?: string;
  checkoutUrl?: string;
  createdAt: string;
  currency?: "INR" | "USD";
  coverPrompt?: string;
  coverImage?: string;
  tags?: string[];
};

export type QueueStatus = "Draft" | "Ready" | "Posted";
export type QueuedPost = {
  id: string;
  platform: string;
  content: string;
  createdAt: string;
  status?: QueueStatus;
  title?: string;
  description?: string;
  tags?: string[];
  thumbnailPrompt?: string;
  chapters?: string;
  mediaUrl?: string;
  day?: string;
  hook?: string;
  caption?: string;
  hashtags?: string[];
  reelScript?: string;
};

export type FavoriteItem = {
  id: string;
  module: "code" | "image" | "video" | "copy";
  title: string;
  content: string;
  createdAt: string;
};

export type CodeSnippet = {
  id: string;
  title: string;
  language: string;
  prompt: string;
  code: string;
  favorite: boolean;
  createdAt: string;
};

const keys = {
  affiliate: "ainpzr:affiliate-links",
  products: "ainpzr:products",
  queue: "ainpzr:social-queue",
  history: "ainpzr:generation-history",
  favorites: "ainpzr:favorites",
  codeSnippets: "ainpzr:code-snippets",
  theme: "ainpzr:theme",
  firstUse: "ainpzr:first-use",
} as const;

export type HistoryItem = { id: string; module: string; prompt: string; result: string; createdAt: string };
export type BackupData = {
  affiliate: AffiliateLink[];
  products: DigitalProduct[];
  queue: QueuedPost[];
  history: HistoryItem[];
  favorites: FavoriteItem[];
  codeSnippets: CodeSnippet[];
};

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const getAffiliateLinks = () => readList<AffiliateLink>(keys.affiliate);
export const getProducts = () => readList<DigitalProduct>(keys.products);
export const getQueuedPosts = () => readList<QueuedPost>(keys.queue);
export const getHistory = () => readList<HistoryItem>(keys.history);
export const getFavorites = () => readList<FavoriteItem>(keys.favorites);
export const getCodeSnippets = () => readList<CodeSnippet>(keys.codeSnippets);

export function saveHistory(item: HistoryItem): HistoryItem[] {
  const history = [item, ...getHistory()].slice(0, 50);
  writeList(keys.history, history);
  return history;
}

export function removeHistory(id: string): HistoryItem[] {
  const history = getHistory().filter((item) => item.id !== id);
  writeList(keys.history, history);
  return history;
}

export function saveFavorite(item: FavoriteItem): FavoriteItem[] {
  const favorites = [item, ...getFavorites().filter((entry) => entry.id !== item.id)].slice(0, 100);
  writeList(keys.favorites, favorites);
  return favorites;
}

export function removeFavorite(id: string): FavoriteItem[] {
  const favorites = getFavorites().filter((item) => item.id !== id);
  writeList(keys.favorites, favorites);
  return favorites;
}

export function saveCodeSnippet(item: CodeSnippet): CodeSnippet[] {
  const snippets = [item, ...getCodeSnippets().filter((entry) => entry.id !== item.id)].slice(0, 100);
  writeList(keys.codeSnippets, snippets);
  return snippets;
}

export function removeCodeSnippet(id: string): CodeSnippet[] {
  const snippets = getCodeSnippets().filter((item) => item.id !== id);
  writeList(keys.codeSnippets, snippets);
  return snippets;
}

export function saveAffiliateLink(link: AffiliateLink) {
  const links = [link, ...getAffiliateLinks().filter((entry) => entry.id !== link.id)];
  writeList(keys.affiliate, links);
  return links;
}

export function updateAffiliateLink(link: AffiliateLink) {
  const links = getAffiliateLinks().map((entry) => entry.id === link.id ? link : entry);
  writeList(keys.affiliate, links);
  return links;
}

export function trackAffiliateClick(id: string) {
  const links = getAffiliateLinks().map((link) => (link.id === id ? { ...link, clicks: link.clicks + 1 } : link));
  writeList(keys.affiliate, links);
  return links;
}

export function deleteAffiliateLink(id: string) {
  const links = getAffiliateLinks().filter((link) => link.id !== id);
  writeList(keys.affiliate, links);
  return links;
}

export function saveProduct(product: DigitalProduct) {
  const products = [product, ...getProducts().filter((entry) => entry.id !== product.id)];
  writeList(keys.products, products);
  return products;
}

export function deleteProduct(id: string) {
  const products = getProducts().filter((product) => product.id !== id);
  writeList(keys.products, products);
  return products;
}

export function queuePost(post: QueuedPost) {
  const posts = [post, ...getQueuedPosts().filter((entry) => entry.id !== post.id)];
  writeList(keys.queue, posts);
  return posts;
}

export function updateQueuedPost(post: QueuedPost) {
  const posts = getQueuedPosts().map((entry) => entry.id === post.id ? post : entry);
  writeList(keys.queue, posts);
  return posts;
}

export function removeQueuedPost(id: string) {
  const posts = getQueuedPosts().filter((post) => post.id !== id);
  writeList(keys.queue, posts);
  return posts;
}

export type Theme = "dark" | "light" | "system";
export function getTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const theme = window.localStorage.getItem(keys.theme);
  return theme === "light" || theme === "dark" || theme === "system" ? theme : "system";
}

export function resolveTheme(theme: Theme): "dark" | "light" {
  if (theme === "system") return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  return theme;
}

export function saveTheme(theme: Theme): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(keys.theme, theme);
    document.documentElement.dataset.theme = resolveTheme(theme);
    document.documentElement.style.colorScheme = resolveTheme(theme);
  }
}

export function resetWorkspace(): void {
  if (typeof window === "undefined") return;
  const theme = window.localStorage.getItem(keys.theme);
  const firstUse = window.localStorage.getItem(keys.firstUse);
  const onboardingDone = window.localStorage.getItem("ainpzr:onboarding:v1");
  window.localStorage.clear();
  if (theme) window.localStorage.setItem(keys.theme, theme);
  if (firstUse) window.localStorage.setItem(keys.firstUse, firstUse);
  if (onboardingDone === "true") window.localStorage.setItem("ainpzr:onboarding:v1", onboardingDone);
}

export function getFirstUseDate(): string {
  if (typeof window === "undefined") return new Date().toISOString().slice(0, 10);
  let date = window.localStorage.getItem(keys.firstUse);
  if (!date) {
    date = new Date().toISOString().slice(0, 10);
    window.localStorage.setItem(keys.firstUse, date);
  }
  return date;
}

export function exportUserData(): BackupData {
  return {
    affiliate: getAffiliateLinks(),
    products: getProducts(),
    queue: getQueuedPosts(),
    history: getHistory(),
    favorites: getFavorites(),
    codeSnippets: getCodeSnippets(),
  };
}

export function importUserData(value: unknown): void {
  if (!value || typeof value !== "object") throw new Error("Backup must be a JSON object.");
  const data = value as Partial<BackupData>;
  const lists: Array<[keyof BackupData, string]> = [
    ["affiliate", keys.affiliate], ["products", keys.products], ["queue", keys.queue], ["history", keys.history],
    ["favorites", keys.favorites], ["codeSnippets", keys.codeSnippets],
  ];
  for (const [field, storageKey] of lists) {
    const list = data[field];
    if (list !== undefined && !Array.isArray(list)) throw new Error(`Backup field "${field}" must be an array.`);
    if (Array.isArray(list)) writeList<unknown>(storageKey, list as unknown[]);
  }
}
