import { defineEventHandler, getQuery } from 'h3';
import { eq, desc } from 'drizzle-orm';
import { useDb } from '../utils/db';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const customerId = (query.customerId as string) || 'C001';

  const { db, schema } = useDb();
  
  const result = await db.select()
    .from(schema.orders)
    .where(eq(schema.orders.customerId, customerId))
    .orderBy(desc(schema.orders.date));

  return {
    success: true,
    orders: result
  };
});
