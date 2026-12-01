import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export const metadata = categoryMetadata("hoa-tuoi");

export default function Page() {
  return <CategoryPage slug="hoa-tuoi" />;
}
