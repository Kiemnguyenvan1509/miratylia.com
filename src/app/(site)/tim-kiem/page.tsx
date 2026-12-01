import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchView } from "@/components/search/SearchView";

export const metadata: Metadata = pageMetadata({
  title: "Tìm kiếm",
  description: "Tìm nước hoa, hoa tươi và hoa sáp tại Mira Tylia.",
  path: "/tim-kiem",
  robots: { index: false, follow: true },
});

export default async function SearchPage() {
  const products = await getAllProducts();
  return (
    <>
      <PageHeader eyebrow="Tìm kiếm" title="Bạn đang tìm sản phẩm nào?" crumb="Tìm kiếm" />
      <section className="pb-16 lg:pb-24">
        <Container>
          <SearchView products={products} />
        </Container>
      </section>
    </>
  );
}
