import { defineEventHandler, readBody } from 'h3';
import { eq } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const orderId = body?.orderId as string;
  const status = body?.status as string; // 'pending' | 'shipped' | 'delivered' | 'cancelled'

  if (!orderId || !status) {
    return {
      success: false,
      message: 'กรุณาระบุรหัสคำสั่งซื้อและสถานะใหม่'
    };
  }

  const { db, schema } = useDb();

  // Check if order exists
  const orderCheck = await db.select()
    .from(schema.orders)
    .where(eq(schema.orders.id, orderId))
    .limit(1);

  if (orderCheck.length === 0) {
    return {
      success: false,
      message: 'ไม่พบคำสั่งซื้อนี้ในระบบ'
    };
  }

  // Update order status
  await db.update(schema.orders)
    .set({ status: status })
    .where(eq(schema.orders.id, orderId));

  console.log(`Order ${orderId} status updated to ${status}`);

  return {
    success: true,
    message: 'อัปเดตสถานะสำเร็จ'
  };
});
