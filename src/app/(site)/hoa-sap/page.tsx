import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export function generateMetadata() {
  return categoryMetadata("hoa-sap");
}

export default function Page() {
  return <CategoryPage slug="hoa-sap" />;
}
