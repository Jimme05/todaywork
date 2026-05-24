import { defineEventHandler, getQuery } from 'h3';
import { eq } from 'drizzle-orm';
import { useDb } from '../utils/db';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const customerId = (query.id as string) || 'C001';

  const { db, schema } = useDb();
  
  const result = await db.select()
    .from(schema.customers)
    .where(eq(schema.customers.id, customerId))
    .limit(1);

  if (result.length === 0) {
    return {
      success: false,
      message: 'Customer not found'
    };
  }

  return {
    success: true,
    customer: result[0]
  };
});
