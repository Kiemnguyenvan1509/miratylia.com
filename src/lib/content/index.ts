/**
 * Đọc nội dung website từ bảng `settings` (chỉ server). Có cache, tag CONTENT_TAG:
 * admin lưu nội dung → updateTag(CONTENT_TAG) → website đổi ngay.
 * Key nào trong database lỗi/thiếu → dùng nội dung mặc định (lib/content/defaults.ts).
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import { DEFAULT_CONTENT } from "./defaults";
import { SETTINGS_SCHEMAS, contactSchema, type ContactSettings, type SettingsKey, type SiteContent } from "./schema";

export const CONTENT_TAG = "content";

function pick<K extends SettingsKey>(rows: Map<string, unknown>, key: K, fallback: unknown) {
  if (!rows.has(key)) return fallback;
  const parsed = SETTINGS_SCHEMAS[key].safeParse(rows.get(key));
  if (!parsed.success) {
    console.error(`[content] Bỏ qua settings.${key} không hợp lệ:`, parsed.error.issues[0]?.message);
    return fallback;
  }
  return parsed.data;
}

/** Thông tin liên hệ: key `contact` (admin lưu) hoặc các key rời do `db:seed` tạo ban đầu. */
function readContact(rows: Map<string, unknown>): ContactSettings | null {
  const d = DEFAULT_CONTENT.settings;
  if (rows.has("contact")) return (pick(rows, "contact", null) as ContactSettings | null) ?? null;
  const legacy = contactSchema.safeParse({
    zaloOaUrl: rows.get("zalo_oa_url") ?? d.zaloOaUrl,
    hotline: rows.get("hotline") ?? d.hotline,
    address: rows.get("address") ?? d.address,
    openingHours: rows.get("opening_hours") ?? d.openingHours,
    mapUrl: rows.get("map_url") ?? d.mapUrl,
    mapEmbedUrl: rows.get("map_embed_url") ?? d.mapEmbedUrl,
    zaloMessageTemplate: rows.get("zalo_message_template") ?? d.zaloMessageTemplate,
    socials: rows.get("socials") ?? d.socials,
  });
  return legacy.success ? legacy.data : null;
}

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);

  const rows = new Map(
    (await query<{ key: string; value: unknown }>("select key, value from settings")).map((r) => [r.key, r.value]),
  );
  const d = DEFAULT_CONTENT;
  const contact = readContact(rows);
  const { showPrices: dShow, policies: dPolicies, ...dContact } = d.settings;

  return {
    settings: {
      ...(contact ?? dContact),
      showPrices: pick(rows, "show_prices", dShow) as boolean,
      policies: pick(rows, "policies", dPolicies) as SiteContent["settings"]["policies"],
    },
    orderSteps: pick(rows, "order_steps", d.orderSteps) as SiteContent["orderSteps"],
    assurances: pick(rows, "product_assurances", d.assurances) as SiteContent["assurances"],
    home: pick(rows, "home", d.home) as SiteContent["home"],
    about: pick(rows, "about", d.about) as SiteContent["about"],
    categoryPages: pick(rows, "category_pages", d.categoryPages) as SiteContent["categoryPages"],
  };
}

export async function getPublicSettings() {
  return (await getSiteContent()).settings;
}
