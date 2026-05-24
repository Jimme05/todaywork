import { defineEventHandler } from 'h3';
import { desc } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async () => {
  const { db, schema } = useDb();

  // Fetch all orders
  const dbOrders = await db.select()
    .from(schema.orders)
    .orderBy(desc(schema.orders.date));

  // Fetch all customers to resolve customer alias
  const dbCustomers = await db.select()
    .from(schema.customers);

  const mappedOrders = dbOrders.map((o: any) => {
    const customer = dbCustomers.find((c: any) => c.id === o.customerId);
    const rawItems = (o.items || []) as any[];
    return {
      id: o.id,
      date: o.date,
      customerId: o.customerId,
      customerAlias: customer ? customer.alias : `ลูกค้า ${o.customerId}`,
      status: o.status,
      paymentMethod: o.paymentMethod,
      itemCount: rawItems.reduce((acc, item) => acc + item.qty, 0),
      total: o.total,
      shippingFee: o.shippingFee
    };
  });

  return {
    success: true,
    orders: mappedOrders
  };
});
