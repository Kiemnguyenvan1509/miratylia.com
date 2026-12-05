import type { Metadata } from "next";
import { Suspense } from "react";
import { BLOG_NAME, BLOG_PATH } from "@/config/blog";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { CategoryNav, GridFallback, PostGrid, parsePage } from "@/components/blog/BlogIndex";

export const metadata: Metadata = pageMetadata({
  title: BLOG_NAME,
  description: `${BLOG_NAME} ${site.name}: bí quyết chọn nước hoa, giữ hoa tươi lâu, bảo quản hoa sáp và gợi ý quà tặng tinh tế cho mọi dịp.`,
  path: BLOG_PATH,
});

export default function BlogPage(props: PageProps<"/cam-nang">) {
  return (
    <>
      <PageHeader
        eyebrow={BLOG_NAME}
        title={`${BLOG_NAME} ${site.name}`}
        crumb={BLOG_NAME}
        intro="Chia sẻ kinh nghiệm chọn mùi hương, chăm sóc hoa và những gợi ý quà tặng tinh tế — để mỗi món quà đều trọn vẹn."
      >
        <div className="pt-2">
          <CategoryNav />
        </div>
      </PageHeader>
      <Suspense fallback={<GridFallback />}>
        <Grid {...props} />
      </Suspense>
    </>
  );
}

async function Grid({ searchParams }: PageProps<"/cam-nang">) {
  const { trang } = await searchParams;
  return <PostGrid page={parsePage(trang)} />;
}
