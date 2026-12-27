export function formatPrice(price: number | null): string {
  if (price === null) return "Price coming soon";
  return `₹${price}`;
}
