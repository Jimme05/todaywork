import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as fs from 'fs';
import * as path from 'path';
import { customers, products, orders, symptomsFaq } from './schema';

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
const client = postgres(connectionString, { prepare: false, ssl: 'require' });
const db = drizzle(client);

async function main() {
  console.log('Altering database schema (raw SQL)...');
  try {
    // Add login columns directly using raw SQL to bypass Drizzle Kit bugs
    await client`ALTER TABLE customers ADD COLUMN IF NOT EXISTS username VARCHAR(50);`;
    await client`ALTER TABLE customers ADD COLUMN IF NOT EXISTS password TEXT;`;
    await client`ALTER TABLE customers ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'customer';`;
    console.log('Database altered successfully.');
  } catch (e) {
    console.warn('Altering schema warning (it might already exist):', e);
  }

  console.log('Cleaning up existing database records...');
  // Delete in order to satisfy foreign key constraint: orders -> customers
  await db.delete(orders);
  await db.delete(customers);
  await db.delete(products);
  await db.delete(symptomsFaq);

  console.log('Seeding database...');

  // 1. Seed Customers
  const customersPath = path.join(process.cwd(), '../../json/customers.json');
  const customersData = JSON.parse(fs.readFileSync(customersPath, 'utf8')).customers;
  const customersToInsert = customersData.map((c: any) => ({
    id: c.id,
    alias: c.alias,
    ageGroup: c.age_group,
    gender: c.gender,
    healthConditions: c.health_conditions,
    totalOrders: c.total_orders,
    totalSpent: c.total_spent,
    lastOrder: c.last_order,
    preferredPayment: c.preferred_payment,
    preferredCategories: c.preferred_categories,
    username: c.id.toLowerCase(),
    password: 'password123',
    role: 'customer',
  }));

  // Append Admin User
  customersToInsert.push({
    id: 'admin',
    alias: 'ผู้ดูแลระบบ (Admin)',
    ageGroup: 'Unknown',
    gender: 'Unknown',
    healthConditions: [],
    totalOrders: 0,
    totalSpent: 0,
    lastOrder: '',
    preferredPayment: 'promptpay',
    preferredCategories: [],
    username: 'admin',
    password: 'password123',
    role: 'admin',
  });
  console.log(`Inserting ${customersToInsert.length} customers...`);
  await db.insert(customers).values(customersToInsert).onConflictDoNothing();

  // 2. Seed Products
  const productsPath = path.join(process.cwd(), '../../json/products.json');
  const productsData = JSON.parse(fs.readFileSync(productsPath, 'utf8')).products;
  const productsToInsert = productsData.map((p: any) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    type: p.type,
    price: p.price,
    stock: p.stock,
    unit: p.unit,
    expiryDate: p.expiry_date,
    description: p.description,
    usage: p.usage,
    warning: p.warning,
    related: p.related,
    rating: p.rating,
    sold: p.sold,
  }));
  console.log(`Inserting ${productsToInsert.length} products...`);
  await db.insert(products).values(productsToInsert).onConflictDoNothing();

  // 3. Seed Orders
  const ordersPath = path.join(process.cwd(), '../../json/orders.json');
  const ordersData = JSON.parse(fs.readFileSync(ordersPath, 'utf8')).orders;
  const ordersToInsert = ordersData.map((o: any) => ({
    id: o.id,
    customerId: o.customer_id,
    date: o.date,
    status: o.status,
    paymentMethod: o.payment_method,
    items: o.items,
    total: o.total,
    shippingFee: o.shipping_fee,
  }));
  console.log(`Inserting ${ordersToInsert.length} orders...`);
  await db.insert(orders).values(ordersToInsert).onConflictDoNothing();

  // 4. Seed Symptoms FAQ
  const symptomsPath = path.join(process.cwd(), '../../json/symptoms_faq.json');
  const symptomsData = JSON.parse(fs.readFileSync(symptomsPath, 'utf8')).symptoms_faq;
  const symptomsToInsert = symptomsData.map((s: any) => ({
    id: s.id,
    symptom: s.symptom,
    keywords: s.keywords,
    description: s.description,
    relatedCategories: s.related_categories,
    relatedProducts: s.related_products,
    advice: s.advice,
    disclaimer: s.disclaimer,
  }));
  console.log(`Inserting ${symptomsToInsert.length} symptoms...`);
  await db.insert(symptomsFaq).values(symptomsToInsert).onConflictDoNothing();

  console.log('Seeding completed successfully!');
  await client.end();
}

main().catch((err) => {
  console.error('Error during seeding:', err);
  process.exit(1);
});
