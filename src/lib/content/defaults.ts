/**
 * Nội dung mặc định = dữ liệu mẫu mốc A. Dùng khi database chưa có key tương ứng
 * (admin chưa lưu lần nào) → website luôn hiển thị được.
 */
import { contact } from "@/config/site";
import { aboutContent, orderSteps } from "@/data/mock/about";
import { categoryPages, productAssurances } from "@/data/mock/categories";
import { aboutTeaser, categoryHome, collectionTeaser, heroContent, zaloCta } from "@/data/mock/home";
import type { SiteContent } from "./schema";

export const DEFAULT_CONTENT: SiteContent = {
  settings: {
    zaloOaUrl: contact.zaloOaUrl,
    hotline: contact.hotline,
    address: contact.address,
    openingHours: contact.openingHours,
    mapUrl: contact.mapUrl,
    mapEmbedUrl: contact.mapEmbedUrl,
    zaloMessageTemplate: contact.zaloMessageTemplate,
    socials: contact.socials.map((s) => ({ ...s })),
    showPrices: contact.showPrices,
    policies: contact.policies.map((p) => ({ ...p })),
  },
  orderSteps: orderSteps.map((s) => ({ ...s })),
  assurances: productAssurances.map((a) => ({ ...a })),
  home: {
    hero: { ...heroContent, primaryCta: { ...heroContent.primaryCta }, highlights: heroContent.highlights.map((h) => ({ ...h })) },
    categories: {
      "nuoc-hoa": structuredClone(categoryHome["nuoc-hoa"]),
      "hoa-tuoi": structuredClone(categoryHome["hoa-tuoi"]),
      "hoa-sap": structuredClone(categoryHome["hoa-sap"]),
    },
    collectionTeaser: { ...collectionTeaser, productIds: [...collectionTeaser.productIds] },
    aboutTeaser: { ...aboutTeaser, values: aboutTeaser.values.map((v) => ({ ...v })) },
    zaloCta: { ...zaloCta, trust: [...zaloCta.trust] },
  },
  about: {
    hero: { ...aboutContent.hero },
    story: {
      ...aboutContent.story,
      paragraphs: [...aboutContent.story.paragraphs],
      images: aboutContent.story.images.map((i) => ({ ...i })),
    },
    values: aboutContent.values.map((v) => ({ ...v })),
    gallery: aboutContent.gallery.map((g) => ({ ...g })),
  },
  categoryPages: {
    "nuoc-hoa": structuredClone(categoryPages["nuoc-hoa"]),
    "hoa-tuoi": structuredClone(categoryPages["hoa-tuoi"]),
    "hoa-sap": structuredClone(categoryPages["hoa-sap"]),
  },
};
