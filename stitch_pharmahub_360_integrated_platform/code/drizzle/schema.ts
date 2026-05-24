import { pgTable, serial, text, varchar, integer, jsonb, doublePrecision } from "drizzle-orm/pg-core";

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  fullName: text('full_name'),
  phone: varchar('phone', { length: 256 }),
});

export const customers = pgTable('customers', {
  id: varchar('id', { length: 50 }).primaryKey(),
  alias: text('alias'),
  ageGroup: text('age_group'),
  gender: varchar('gender', { length: 10 }),
  healthConditions: jsonb('health_conditions'),
  totalOrders: integer('total_orders'),
  totalSpent: integer('total_spent'),
  lastOrder: varchar('last_order', { length: 50 }),
  preferredPayment: text('preferred_payment'),
  preferredCategories: jsonb('preferred_categories'),
  username: varchar('username', { length: 50 }),
  password: text('password'),
  role: text('role').default('customer'),
});

export const products = pgTable('products', {
  id: varchar('id', { length: 50 }).primaryKey(),
  name: text('name'),
  brand: text('brand'),
  category: text('category'),
  type: text('type'),
  price: integer('price'),
  stock: integer('stock'),
  unit: text('unit'),
  expiryDate: varchar('expiry_date', { length: 50 }),
  description: text('description'),
  usage: text('usage'),
  warning: text('warning'),
  related: jsonb('related'),
  rating: doublePrecision('rating'),
  sold: integer('sold'),
});

export const orders = pgTable('orders', {
  id: varchar('id', { length: 50 }).primaryKey(),
  customerId: varchar('customer_id', { length: 50 }).references(() => customers.id),
  date: varchar('date', { length: 50 }),
  status: text('status'),
  paymentMethod: text('payment_method'),
  items: jsonb('items'),
  total: integer('total'),
  shippingFee: integer('shipping_fee'),
});

export const symptomsFaq = pgTable('symptoms_faq', {
  id: varchar('id', { length: 50 }).primaryKey(),
  symptom: text('symptom'),
  keywords: jsonb('keywords'),
  description: text('description'),
  relatedCategories: jsonb('related_categories'),
  relatedProducts: jsonb('related_products'),
  advice: text('advice'),
  disclaimer: text('disclaimer'),
});
