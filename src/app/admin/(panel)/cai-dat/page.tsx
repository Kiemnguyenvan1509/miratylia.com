import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { getSiteContent } from "@/lib/content";
import { SOCIAL_NAMES } from "@/lib/content/schema";
import { PageTitle } from "@/components/admin/PageTitle";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Liên hệ & cài đặt" };

export default async function SettingsAdminPage() {
  await requireAdmin();
  const { settings, orderSteps, assurances } = await getSiteContent();
  const { showPrices, policies, ...contact } = settings;
  // Luôn đủ 3 mạng xã hội theo thứ tự cố định.
  const socials = SOCIAL_NAMES.map((n) => ({ name: n, url: contact.socials.find((s) => s.name === n)?.url ?? "" }));
  return (
    <>
      <PageTitle title="Liên hệ & cài đặt" description="Zalo, hotline, địa chỉ, chính sách và bật/tắt giá." />
      <SettingsForm
        initial={{
          contact: { ...contact, socials },
          show_prices: showPrices,
          policies,
          order_steps: orderSteps,
          product_assurances: assurances,
        }}
      />
    </>
  );
}
