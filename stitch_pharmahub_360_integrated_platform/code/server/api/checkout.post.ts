import { defineEventHandler, readBody } from 'h3';
import { inArray } from 'drizzle-orm';
import { useDb } from '../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const items = body?.items || [];
  const paymentMethod = body?.paymentMethod || 'promptpay';
  const customerId = body?.customerId || 'C001';

  if (items.length === 0) {
    return {
      success: false,
      message: 'Cart is empty.'
    };
  }

  const { db, schema } = useDb();

  // 1. Generate Order ID (incrementing O030, O031, etc.)
  const allOrders = await db.select().from(schema.orders);
  const numericIds = allOrders.map((o: any) => {
    const numPart = o.id.replace('O', '');
    return parseInt(numPart) || 0;
  });
  const nextNum = Math.max(...numericIds, 0) + 1;
  const nextOrderId = `O${String(nextNum).padStart(3, '0')}`;

  // 2. Fetch product details from db to compute totals
  const productIds = items.map((i: any) => i.productId);
  const dbProducts = await db.select()
    .from(schema.products)
    .where(inArray(schema.products.id, productIds));

  const orderItems = items.map((item: any) => {
    const p = dbProducts.find((prod: any) => prod.id === item.productId);
    const price = p ? p.price : 0;
    return {
      product_id: item.productId,
      qty: item.qty,
      price: price
    };
  });

  const subtotal = orderItems.reduce((acc: number, item: any) => acc + (item.price * item.qty), 0);
  const shippingFee = subtotal >= 500 ? 0 : 50;
  const total = subtotal + shippingFee;

  // 3. Insert into DB
  const todayStr = new Date().toISOString().split('T')[0];
  await db.insert(schema.orders).values({
    id: nextOrderId,
    customerId: customerId,
    date: todayStr,
    status: 'pending',
    paymentMethod: paymentMethod,
    items: orderItems,
    total: total,
    shippingFee: shippingFee
  });

  console.log(`Successfully created new order: ${nextOrderId} for customer: ${customerId}`);

  return {
    success: true,
    orderId: nextOrderId,
    total: total
  };
});
