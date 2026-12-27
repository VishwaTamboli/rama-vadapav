import OrderMenuClient from "@/components/order/OrderMenuClient";
import { getCategories, getProducts } from "@/lib/repositories/content";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const [{ table }, categories, products] = await Promise.all([
    searchParams,
    getCategories(),
    getProducts(),
  ]);

  const initialTable = typeof table === "string" ? table.trim().slice(0, 20) : "";

  return (
    <OrderMenuClient
      categories={categories}
      products={products}
      initialTable={initialTable}
    />
  );
}
