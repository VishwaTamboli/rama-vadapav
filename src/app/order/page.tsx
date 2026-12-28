import OrderMenuClient from "@/components/order/OrderMenuClient";
import { getCategories, getProducts } from "@/lib/repositories/content";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return <OrderMenuClient categories={categories} products={products} />;
}
