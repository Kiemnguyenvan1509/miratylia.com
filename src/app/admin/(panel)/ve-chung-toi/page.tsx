import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/session";
import { getSiteContent } from "@/lib/content";
import { PageTitle } from "@/components/admin/PageTitle";
import { AboutForm } from "./AboutForm";

export const metadata: Metadata = { title: "Về chúng tôi" };

export default async function AboutAdminPage() {
  await requireAdmin();
  const content = await getSiteContent();
  return (
    <>
      <PageTitle title="Về chúng tôi" description="Câu chuyện, giá trị và hình ảnh cửa hàng." />
      <AboutForm initial={content.about} />
    </>
  );
}
