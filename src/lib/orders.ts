import type { Prisma } from "@prisma/client";
/** برگرداندن موجودی اقلام یک سفارش لغوشده (داخل تراکنش). */
export async function restoreStock(tx: Prisma.TransactionClient, items: { productId: string; variantId: string | null; quantity: number }[]) {
  for (const i of items) {
    if (i.variantId) await tx.productVariant.update({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
    await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
  }
}
