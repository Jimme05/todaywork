import { defineEventHandler, readBody, setCookie } from 'h3';
import { eq, and } from 'drizzle-orm';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const username = (body?.username as string || '').trim().toLowerCase();
  const password = body?.password as string || '';

  if (!username || !password) {
    return {
      success: false,
      message: 'กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน'
    };
  }

  const { db, schema } = useDb();

  // Query matching customer
  const result = await db.select()
    .from(schema.customers)
    .where(
      and(
        eq(schema.customers.username, username),
        eq(schema.customers.password, password)
      )
    )
    .limit(1);

  if (result.length === 0) {
    return {
      success: false,
      message: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง'
    };
  }

  const customer = result[0];
  const userRole = customer.role || 'customer';

  // Set session cookie for 7 days
  setCookie(event, 'pharmahub_session', customer.id, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  // Set role cookie for 7 days
  setCookie(event, 'pharmahub_role', userRole, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  return {
    success: true,
    customer: {
      id: customer.id,
      alias: customer.alias,
      role: userRole
    }
  };
});
