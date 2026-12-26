export function qrImageUrl(value: string, size = 200): string {
  const safeSize = Math.min(1000, Math.max(100, Math.round(size)));
  return `https://api.qrserver.com/v1/create-qr-code/?size=${safeSize}x${safeSize}&data=${encodeURIComponent(value)}`;
}
