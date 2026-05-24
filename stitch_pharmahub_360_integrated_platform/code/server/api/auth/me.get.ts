import { defineEventHandler, getCookie } from 'h3';
import { eq } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const customerId = getCookie(event, 'pharmahub_session');

  if (!customerId) {
    return {
      loggedIn: false
    };
  }

  const { db, schema } = useDb();

  const result = await db.select()
    .from(schema.customers)
    .where(eq(schema.customers.id, customerId))
    .limit(1);

  if (result.length === 0) {
    return {
      loggedIn: false
    };
  }

  const customer = result[0];

  return {
    loggedIn: true,
    customerId: customer.id,
    alias: customer.alias
  };
});
