import { defineEventHandler, readBody } from 'h3';
import { eq } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const productId = body?.productId as string;
  const restockAmount = parseInt(body?.amount as string || '50') || 50;

  if (!productId) {
    return {
      success: false,
      message: 'กรุณาระบุรหัสสินค้า'
    };
  }

  const { db, schema } = useDb();

  const productCheck = await db.select()
    .from(schema.products)
    .where(eq(schema.products.id, productId))
    .limit(1);

  if (productCheck.length === 0) {
    return {
      success: false,
      message: 'ไม่พบสินค้านี้ในระบบ'
    };
  }

  const currentProduct = productCheck[0];
  const newStock = (currentProduct.stock || 0) + restockAmount;

  await db.update(schema.products)
    .set({ stock: newStock })
    .where(eq(schema.products.id, productId));

  console.log(`Product ${productId} restocked by ${restockAmount}. New stock: ${newStock}`);

  return {
    success: true,
    newStock: newStock,
    message: 'เติมสต็อกสินค้าสำเร็จ'
  };
});
