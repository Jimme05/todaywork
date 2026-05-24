import { defineEventHandler } from 'h3';
import { asc } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async () => {
  const { db, schema } = useDb();

  const dbProducts = await db.select()
    .from(schema.products)
    .orderBy(asc(schema.products.id));

  return {
    success: true,
    products: dbProducts
  };
});
