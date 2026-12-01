import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export function generateMetadata() {
  return categoryMetadata("hoa-tuoi");
}

export default function Page() {
  return <CategoryPage slug="hoa-tuoi" />;
}
