import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as fs from 'fs';
import * as path from 'path';
import { customers, products, orders, symptomsFaq } from './drizzle/schema';

// Load .env manually
try {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envFile = fs.readFileSync(envPath, 'utf-8');
    envFile.split('\n').forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        if (key) {
          let value = match[2] || '';
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.substring(1, value.length - 1);
          } else if (value.startsWith("'") && value.endsWith("'")) {
            value = value.substring(1, value.length - 1);
          }
          process.env[key] = value;
        }
      }
    });
  }
} catch (e) {
  console.error('Failed to load .env file', e);
}

const connectionString = process.env.DATABASE_URL || '';

// Disable prefetch as it is not supported for "Transaction" pool mode
const client = postgres(connectionString, { prepare: false, ssl: 'require' });
const db = drizzle(client);

async function testQuery() {
  console.log('Connecting to database and executing test queries...');
  
  const allCustomers = await db.select().from(customers);
  const allProducts = await db.select().from(products);
  const allOrders = await db.select().from(orders);
  const allSymptoms = await db.select().from(symptomsFaq);

  console.log(`- Customers count: ${allCustomers.length}`);
  console.log(`- Products count: ${allProducts.length}`);
  console.log(`- Orders count: ${allOrders.length}`);
  console.log(`- Symptoms count: ${allSymptoms.length}`);

  if (allCustomers.length > 0) {
    console.log('\nSample Customer:', allCustomers[0]);
  }
  if (allProducts.length > 0) {
    console.log('\nSample Product:', allProducts[0]);
  }

  await client.end();
}

testQuery().catch((err) => {
  console.error('Error during test query:', err);
  process.exit(1);
});
