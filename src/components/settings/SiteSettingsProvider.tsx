"use client";

import { createContext, use, type ReactNode } from "react";
import type { PublicSettings } from "@/lib/content/schema";

/**
 * Cài đặt chung (hotline, Zalo, bật/tắt giá...) cho các Client Component.
 * Server Component thì gọi thẳng `getPublicSettings()`.
 * Giá trị do layout (site) đọc từ database (có cache) rồi truyền vào.
 */
const SiteSettingsContext = createContext<PublicSettings | null>(null);

export function SiteSettingsProvider({ value, children }: { value: PublicSettings; children: ReactNode }) {
  return <SiteSettingsContext value={value}>{children}</SiteSettingsContext>;
}

export function useSiteSettings(): PublicSettings {
  const value = use(SiteSettingsContext);
  if (!value) throw new Error("useSiteSettings phải nằm trong <SiteSettingsProvider>");
  return value;
}
