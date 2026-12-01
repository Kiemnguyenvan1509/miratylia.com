import { CategoryPage, categoryMetadata } from "@/components/catalog/CategoryPage";

export const metadata = categoryMetadata("hoa-sap");

export default function Page() {
  return <CategoryPage slug="hoa-sap" />;
}
