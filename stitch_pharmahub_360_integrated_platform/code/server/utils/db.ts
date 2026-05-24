import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../../drizzle/schema';

let db: any;
let client: any;

export function useDb() {
  if (!db) {
    const connectionString = process.env.DATABASE_URL || '';
    client = postgres(connectionString, { prepare: false, ssl: 'require' });
    db = drizzle(client, { schema });
  }
  return { db, schema };
}
