/**
 * Link chat Facebook từ link Fanpage admin nhập ở "Liên hệ & cài đặt → Mạng xã hội".
 * Fanpage có tên riêng (facebook.com/miratylia) → mở thẳng Messenger (m.me/miratylia) để khách nhắn tin ngay;
 * link dạng khác (profile.php?id=..., đường dẫn lạ) → giữ nguyên link Fanpage.
 */
const RESERVED = new Set(["profile.php", "pages", "people", "groups", "share", "sharer", "watch", "events", "pg"]);

export function facebookChatUrl(socials: { name: string; url: string }[]): string | null {
  const raw = socials.find((s) => s.name === "Facebook")?.url?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^(www|m|web)\./, "");
    if (host === "m.me") return url.toString();
    const username = url.pathname.split("/").filter(Boolean)[0];
    if (host === "facebook.com" && username && !RESERVED.has(username.toLowerCase()) && /^[\w.-]+$/.test(username)) {
      return `https://m.me/${username}`;
    }
    return url.toString();
  } catch {
    return null;
  }
}
