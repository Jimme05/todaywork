<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({ title: 'PharmaHub 360 - ประวัติการสั่งซื้อ' })

interface OrderItem {
  id: string
  date: string
  products: string
  total: string
  status: string
  statusLabel: string
  statusClass: string
}

const orders = ref<OrderItem[]>([])
const isLoading = ref(false)

const productNames: Record<string, string> = {
  P001: 'พาราเซตามอล 500mg',
  P002: 'ไอบูโพรเฟน 400mg',
  P003: 'ยาแก้แพ้ Cetirizine 10mg',
  P004: 'ยาแก้ไอ Bisolvon',
  P005: 'น้ำเกลือล้างจมูก Saline Spray',
  P006: 'วิตามินซี 1000mg',
  P007: 'วิตามินดี 1000 IU',
  P008: 'โอเมก้า 3 Fish Oil 1000mg',
  P009: 'แคลเซียม + วิตามินดี3',
  P010: 'ยาธาตุน้ำขาว',
  P011: 'ครีมทากลาก Canesten',
  P012: 'ผ้าพันแผลยืดหยุ่น',
  P013: 'โปรไบโอติกส์ 10 สายพันธุ์',
  P014: 'ครีมกันแดด SPF 50+',
  P015: 'เทอร์โมมิเตอร์ดิจิทัล'
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'pending': return 'รอดำเนินการ'
    case 'shipped': return 'กำลังจัดส่ง'
    case 'delivered': return 'สำเร็จ'
    case 'cancelled': return 'ยกเลิก'
    default: return status
  }
}

function getStatusClass(status: string) {
  switch (status) {
    case 'pending': return 'bg-tertiary-fixed text-tertiary-container'
    case 'shipped': return 'bg-primary-container text-on-primary-container'
    case 'delivered': return 'bg-secondary-container text-on-secondary-container'
    case 'cancelled': return 'bg-error-container text-on-error-container'
    default: return 'bg-surface-variant text-on-surface-variant'
  }
}

async function fetchOrders() {
  isLoading.value = true
  const session = useCookie('pharmahub_session')
  const customerId = session.value || 'C001'
  try {
    const response = await $fetch<{ success: boolean; orders: any[] }>(`/api/orders?customerId=${customerId}`)
    if (response && response.success && response.orders) {
      orders.value = response.orders.map(o => {
        const rawItems = (o.items || []) as any[]
        let productsSummary = ''
        if (rawItems.length > 0) {
          const firstItem = rawItems[0]
          const firstItemName = productNames[firstItem.product_id] || firstItem.product_id
          if (rawItems.length > 1) {
            productsSummary = `${firstItemName} (${firstItem.qty} ชิ้น) และอีก ${rawItems.length - 1} รายการ`
          } else {
            productsSummary = `${firstItemName} (${firstItem.qty} ชิ้น)`
          }
        } else {
          productsSummary = 'ไม่มีรายการสินค้า'
        }

        return {
          id: o.id,
          date: o.date,
          products: productsSummary,
          total: `฿${(o.total || 0).toFixed(2)}`,
          status: o.status || 'pending',
          statusLabel: getStatusLabel(o.status || 'pending'),
          statusClass: getStatusClass(o.status || 'pending')
        }
      })
    }
  } catch (err) {
    console.error('Error fetching orders:', err)
  } finally {
    isLoading.value = false
  }
}

function viewDetail(orderId: string) {
  navigateTo(`/admin-order-detail?id=${orderId}`)
}

async function handleLogout() {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' });
    navigateTo('/login');
  } catch (e) {
    console.error('Error logging out:', e);
  }
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="bg-background text-on-background font-body-md text-body-md min-h-screen flex flex-col antialiased">
    <!-- Navbar -->
    <nav class="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface border-b border-outline-variant sticky top-0 z-50">
      <div class="flex-shrink-0 w-1/3 flex items-center">
        <NuxtLink class="text-headline-md font-headline-md text-primary font-bold tracking-tight" to="/customer-home">PharmaHub 360</NuxtLink>
      </div>
      <div class="hidden md:flex items-center gap-lg">
        <NuxtLink class="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md" to="/customer-home">หน้าหลัก</NuxtLink>
        <NuxtLink class="text-primary font-bold border-b-2 border-primary pb-1 font-label-md text-label-md" to="/order-history">ประวัติการสั่งซื้อ</NuxtLink>
        <NuxtLink class="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md" to="/symptom-checker">เช็คอาการเจ็บป่วย</NuxtLink>
      </div>
      <div class="flex-shrink-0 w-1/3 flex items-center justify-end gap-sm">
        <NuxtLink to="/symptom-checker" class="relative p-xs text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container rounded-full">
          <span class="material-symbols-outlined">shopping_cart</span>
        </NuxtLink>
        <button @click="handleLogout" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors text-on-surface border border-outline-variant" title="ออกจากระบบ">
          <span class="material-symbols-outlined">logout</span>
        </button>
      </div>
    </nav>

    <main class="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-lg md:py-xl flex flex-col gap-xl">
      <header class="flex flex-col gap-base">
        <h1 class="font-headline-lg-mobile md:font-display-lg text-headline-lg-mobile md:text-display-lg text-on-background">ประวัติการสั่งซื้อ</h1>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start relative">
        <!-- Loading Overlay -->
        <div v-if="isLoading" class="absolute inset-0 bg-background/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-xl min-h-[200px]">
          <span class="animate-spin material-symbols-outlined text-[36px] text-primary">progress_activity</span>
        </div>

        <section class="lg:col-span-12 flex flex-col gap-md">
          <div class="overflow-x-auto">
            <div class="inline-block min-w-full align-middle">
              <div class="overflow-hidden border border-outline-variant rounded-xl bg-surface">
                <table class="min-w-full divide-y divide-outline-variant">
                  <thead class="bg-surface-container-low">
                    <tr>
                      <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">รหัสคำสั่งซื้อ</th>
                      <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">วันที่สั่งซื้อ</th>
                      <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">รายการสินค้า</th>
                      <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">ยอดรวม</th>
                      <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">สถานะ</th>
                      <th class="relative px-6 py-4" scope="col">
                        <span class="sr-only">รายละเอียด</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-outline-variant bg-surface">
                    <tr v-if="orders.length === 0 && !isLoading">
                      <td colspan="6" class="px-6 py-12 text-center text-on-surface-variant font-body-md">
                        ไม่พบข้อมูลประวัติการสั่งซื้อของคุณ
                      </td>
                    </tr>
                    <tr v-for="order in orders" :key="order.id" class="hover:bg-surface-container-lowest transition-colors">
                      <td class="px-6 py-4 whitespace-nowrap font-code-md text-code-md text-on-background font-bold">{{ order.id }}</td>
                      <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{{ order.date }}</td>
                      <td class="px-6 py-4 font-body-sm text-body-sm text-on-background">{{ order.products }}</td>
                      <td class="px-6 py-4 whitespace-nowrap font-label-md text-label-md text-primary">{{ order.total }}</td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span :class="['inline-flex items-center px-3 py-1 rounded-full font-label-sm text-label-sm border border-outline-variant/30', order.statusClass]">
                          {{ order.statusLabel }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-right">
                        <button @click="viewDetail(order.id)" class="text-primary font-label-md text-label-md hover:underline font-bold">ดูรายละเอียด</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
