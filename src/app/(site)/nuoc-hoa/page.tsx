import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export function generateMetadata() {
  return categoryMetadata("nuoc-hoa");
}

export default function Page() {
  return <CategoryPage slug="nuoc-hoa" />;
}
