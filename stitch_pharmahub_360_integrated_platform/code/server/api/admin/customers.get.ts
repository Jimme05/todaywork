import { defineEventHandler } from 'h3';
import { ne } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async () => {
  const { db, schema } = useDb();

  const dbCustomers = await db.select()
    .from(schema.customers)
    .where(ne(schema.customers.id, 'admin'));

  return {
    success: true,
    customers: dbCustomers
  };
});
