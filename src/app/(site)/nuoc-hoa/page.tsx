import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export const metadata = categoryMetadata("nuoc-hoa");

export default function Page() {
  return <CategoryPage slug="nuoc-hoa" />;
}
