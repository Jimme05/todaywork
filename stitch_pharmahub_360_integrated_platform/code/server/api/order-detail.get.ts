import { defineEventHandler, getQuery } from 'h3';
import { eq, inArray } from 'drizzle-orm';
import { useDb } from '../utils/db';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const orderId = (query.id as string) || '';

  if (!orderId) {
    return {
      success: false,
      message: 'Please provide an order ID'
    };
  }

  const { db, schema } = useDb();

  // 1. Fetch the order
  const orderRecord = await db.select()
    .from(schema.orders)
    .where(eq(schema.orders.id, orderId))
    .limit(1);

  if (orderRecord.length === 0) {
    return {
      success: false,
      message: 'Order not found'
    };
  }

  const order = orderRecord[0];

  // 2. Fetch the customer
  const customerRecord = await db.select()
    .from(schema.customers)
    .where(eq(schema.customers.id, order.customerId || ''))
    .limit(1);
  const customer = customerRecord[0] || {
    id: order.customerId || 'C001',
    alias: 'General Customer',
    gender: 'Unknown',
    ageGroup: 'Unknown'
  };

  // 3. Fetch product details for the order items
  const rawItems = (order.items || []) as any[];
  const productIds = rawItems.map(item => item.product_id);
  
  let dbProducts: any[] = [];
  if (productIds.length > 0) {
    dbProducts = await db.select()
      .from(schema.products)
      .where(inArray(schema.products.id, productIds));
  }

  const mappedItems = rawItems.map(item => {
    const p = dbProducts.find(prod => prod.id === item.product_id) || {};
    return {
      name: p.name || `Product ${item.product_id}`,
      description: p.description || p.brand || '',
      icon: p.category === 'ยาระบบทางเดินอาหาร' ? 'medication' : (p.category === 'ยาแก้แพ้' ? 'vaccines' : 'sanitizer'),
      sku: p.id || item.product_id,
      quantity: item.qty,
      unitPrice: `฿${item.price.toFixed(2)}`,
      total: `฿${(item.price * item.qty).toFixed(2)}`
    };
  });

  // Calculate Subtotal and totals
  const subtotalVal = rawItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const totalVal = subtotalVal + (order.shippingFee || 0);

  return {
    success: true,
    orderData: {
      orderNumber: `Order ${order.id}`,
      status: order.status === 'delivered' ? 'Completed' : (order.status === 'pending' ? 'Pending Shipment' : (order.status === 'shipped' ? 'Shipped' : 'Cancelled')),
      placedDate: `Placed on ${order.date}`,
      items: mappedItems,
      payment: {
        subtotal: `฿${subtotalVal.toFixed(2)}`,
        shipping: `฿${(order.shippingFee || 0).toFixed(2)}`,
        discount: '฿0.00',
        total: `฿${totalVal.toFixed(2)}`
      },
      customer: {
        name: customer.alias || `Customer ${customer.id}`,
        initials: (customer.alias || 'C').substring(0, 2).toUpperCase(),
        email: `${(customer.id || 'C001').toLowerCase()}@pharmahub.com`,
        phone: '+66 81 234 5678'
      },
      address: {
        type: 'Home',
        fullAddress: [
          '123/45 Sukhumvit Road, Soi 21',
          'Khlong Toei Nuea, Watthana',
          'Bangkok 10110',
          'Thailand'
        ]
      }
    }
  };
});
