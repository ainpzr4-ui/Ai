export type AffiliateLink = {
  id: string;
  name: string;
  destination: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
};

export type DigitalProduct = {
  id: string;
  name: string;
  description: string;
  price: string;
  createdAt: string;
};

export type QueuedPost = {
  id: string;
  platform: string;
  content: string;
  createdAt: string;
};

const keys = {
  affiliate: "ainpzr:affiliate-links",
  products: "ainpzr:products",
  queue: "ainpzr:social-queue",
} as const;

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

export function saveAffiliateLink(link: AffiliateLink) {
  const links = [link, ...getAffiliateLinks()];
  writeList(keys.affiliate, links);
  return links;
}

export function trackAffiliateClick(id: string) {
  const links = getAffiliateLinks().map((link) => (link.id === id ? { ...link, clicks: link.clicks + 1 } : link));
  writeList(keys.affiliate, links);
  return links;
}

export function saveProduct(product: DigitalProduct) {
  const products = [product, ...getProducts()];
  writeList(keys.products, products);
  return products;
}

export function queuePost(post: QueuedPost) {
  const posts = [post, ...getQueuedPosts()];
  writeList(keys.queue, posts);
  return posts;
}
