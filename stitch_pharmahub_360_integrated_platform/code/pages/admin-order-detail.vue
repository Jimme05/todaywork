<template>
  <div class="bg-surface text-on-surface font-body-md min-h-screen flex antialiased">
    <!-- SideNavBar -->
    <aside class="fixed left-0 top-0 h-screen w-72 bg-surface-container-low border-r border-outline-variant flex flex-col py-lg px-xs z-40 hidden md:flex">
      <div class="px-md mb-xl">
        <NuxtLink to="/admin-dashboard" class="font-headline-md text-headline-md font-bold text-primary mb-base block">Admin Panel</NuxtLink>
        <p class="font-label-sm text-label-sm text-on-surface-variant">Terminal ID: TM-9942</p>
      </div>
      <nav class="flex-1 flex flex-col gap-xs px-xs">
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-dashboard">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">dashboard</span>
          <span class="font-label-md text-label-md">Dashboard</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm bg-secondary-container text-on-secondary-container rounded-xl scale-95 transition-transform duration-150 shadow-sm" to="/admin-orders">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">receipt_long</span>
          <span class="font-label-md text-label-md">Order Queue</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-inventory">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">inventory_2</span>
          <span class="font-label-md text-label-md">Inventory</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-crm">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">group</span>
          <span class="font-label-md text-label-md">Customer CRM</span>
        </NuxtLink>
        <button @click="handleLogout" class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl w-full text-left">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">logout</span>
          <span class="font-label-md text-label-md text-on-surface-variant">ออกจากระบบ</span>
        </button>
      </nav>
    </aside>

    <!-- Main Content -->
    <main class="flex-grow ml-0 md:ml-72 bg-surface min-h-screen p-margin-mobile md:p-margin-desktop overflow-y-auto">
      <!-- Top Action Bar -->
      <div class="flex items-center justify-between mb-lg pb-sm border-b border-outline-variant">
        <div class="flex items-center gap-sm">
          <button @click="goBack" class="p-xs text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container rounded-full flex items-center justify-center">
            <span class="material-symbols-outlined">arrow_back</span>
          </button>
          <div v-if="orderDetail">
            <h2 class="font-headline-md text-headline-md text-primary flex items-center gap-sm">
              {{ orderDetail.orderNumber }}
              <span :class="['inline-flex items-center px-3 py-1 rounded-full font-label-sm text-label-sm border border-outline-variant/30', getStatusClass(orderDetail.status)]">
                {{ getStatusLabel(orderDetail.status) }}
              </span>
            </h2>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-base">{{ orderDetail.placedDate }}</p>
          </div>
          <div v-else-if="isLoading">
            <h2 class="font-headline-md text-headline-md text-primary">กำลังโหลดข้อมูล...</h2>
          </div>
          <div v-else>
            <h2 class="font-headline-md text-headline-md text-error">เกิดข้อผิดพลาด</h2>
          </div>
        </div>
        
        <div v-if="orderDetail" class="flex items-center gap-sm">
          <!-- Update Status Button -->
          <button 
            v-if="orderDetail.status === 'Pending Shipment'"
            @click="updateStatus('shipped')"
            class="px-md py-sm bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md rounded-lg transition-colors min-h-[44px] font-bold active:scale-[0.98]"
          >
            จัดส่งสินค้าแล้ว (Shipped)
          </button>
          <button 
            v-else-if="orderDetail.status === 'Shipped'"
            @click="updateStatus('delivered')"
            class="px-md py-sm bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container font-label-md text-label-md rounded-lg transition-colors min-h-[44px] font-bold active:scale-[0.98]"
          >
            ส่งสำเร็จ (Delivered)
          </button>
          <button 
            v-if="orderDetail.status !== 'Completed' && orderDetail.status !== 'Cancelled'"
            @click="updateStatus('cancelled')"
            class="px-md py-sm border border-error text-error font-label-md text-label-md rounded-lg hover:bg-error-container/10 transition-colors min-h-[44px] active:scale-[0.98]"
          >
            ยกเลิกคำสั่งซื้อ
          </button>
          <button class="px-md py-sm border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container transition-colors min-h-[44px]">
            Print Invoice
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 gap-md">
        <span class="animate-spin material-symbols-outlined text-[48px] text-primary">progress_activity</span>
        <p class="text-on-surface-variant font-body-lg">กำลังดึงรายละเอียดคำสั่งซื้อ...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="fetchError" class="flex flex-col items-center justify-center py-20 gap-md text-center max-w-md mx-auto">
        <span class="material-symbols-outlined text-[64px] text-error">error</span>
        <p class="text-on-surface-variant font-body-lg">{{ fetchError }}</p>
        <button @click="goBack" class="mt-sm bg-primary text-on-primary font-label-md text-label-md py-2 px-6 rounded-lg hover:bg-primary-container transition-colors">
          กลับไปหน้าประวัติการสั่งซื้อ
        </button>
      </div>

      <!-- 12-Column Grid Layout -->
      <div v-else-if="orderDetail" class="grid grid-cols-1 xl:grid-cols-12 gap-gutter">
        <!-- Left Column: Order Items & Payment -->
        <div class="xl:col-span-8 flex flex-col gap-gutter">
          <!-- Order Items Card -->
          <section class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
            <div class="px-md py-sm border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
              <h3 class="font-label-md text-label-md text-on-surface">รายการสินค้าในคำสั่งซื้อ</h3>
              <span class="font-label-sm text-label-sm text-on-surface-variant">{{ orderDetail.items.length }} รายการ</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-outline-variant bg-surface-container-lowest font-label-sm text-label-sm text-on-surface-variant">
                    <th class="px-md py-sm font-medium">รายละเอียดสินค้า</th>
                    <th class="px-md py-sm font-medium">รหัสสินค้า</th>
                    <th class="px-md py-sm font-medium text-right">จำนวน</th>
                    <th class="px-md py-sm font-medium text-right">ราคาต่อหน่วย</th>
                    <th class="px-md py-sm font-medium text-right">ยอดรวม</th>
                  </tr>
                </thead>
                <tbody class="font-body-md text-body-md">
                  <tr v-for="item in orderDetail.items" :key="item.sku" class="border-b border-outline-variant hover:bg-surface-container-low transition-colors h-[52px]">
                    <td class="px-md py-sm flex items-center gap-sm">
                      <div class="w-10 h-10 bg-surface-container rounded border border-outline-variant flex items-center justify-center flex-shrink-0">
                        <span class="material-symbols-outlined text-outline-variant text-[20px]">{{ item.icon }}</span>
                      </div>
                      <div>
                        <p class="font-label-md text-label-md text-on-surface">{{ item.name }}</p>
                        <p class="font-body-sm text-body-sm text-on-surface-variant">{{ item.description }}</p>
                      </div>
                    </td>
                    <td class="px-md py-sm font-code-md text-code-md text-on-surface-variant">{{ item.sku }}</td>
                    <td class="px-md py-sm text-right">{{ item.quantity }}</td>
                    <td class="px-md py-sm text-right">{{ item.unitPrice }}</td>
                    <td class="px-md py-sm text-right font-label-md text-label-md">{{ item.total }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Payment Details -->
          <section class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col md:flex-row">
            <div class="flex-1 p-md border-b md:border-b-0 md:border-r border-outline-variant">
              <h3 class="font-label-md text-label-md text-on-surface mb-sm flex items-center gap-xs">
                <span class="material-symbols-outlined text-[20px] text-primary">payments</span>
                สรุปยอดชำระเงิน
              </h3>
              <div class="space-y-sm mt-md font-body-md text-body-md">
                <div class="flex justify-between text-on-surface-variant">
                  <span>ยอดรวมสินค้า</span>
                  <span>{{ orderDetail.payment.subtotal }}</span>
                </div>
                <div class="flex justify-between text-on-surface-variant">
                  <span>ค่าบริการจัดส่ง</span>
                  <span>{{ orderDetail.payment.shipping }}</span>
                </div>
                <div class="flex justify-between text-on-surface-variant">
                  <span>ส่วนลด</span>
                  <span class="text-secondary">{{ orderDetail.payment.discount }}</span>
                </div>
                <div class="pt-sm border-t border-outline-variant mt-sm flex justify-between items-center">
                  <span class="font-label-md text-label-md text-on-surface">ยอดเงินสุทธิ</span>
                  <span class="font-headline-md text-headline-md text-primary">{{ orderDetail.payment.total }}</span>
                </div>
              </div>
            </div>
            <div class="flex-1 p-md bg-surface-container-low flex flex-col items-center justify-center">
              <div class="w-full max-w-[200px] bg-surface-container-lowest rounded-lg border border-outline-variant p-base shadow-sm relative group cursor-pointer">
                <img alt="Bank Transfer Receipt" class="w-full h-auto rounded object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAakmt8NNZdiwwEXti0KK5nN-Ujzbcc3a4xMSobpnD8cHgm_Ph6H3pg6KZJAWDykEK1taG6bAF446k-9hqiSVON1L0MB7RV33X8hoNQ2N-WarEnS2pDVYStPlah6eHfl4GUEurPyzVIHBnH1bPqJDD090teNhEg-8eeeXgHeaPrV_72tfmrAqfYkTLUB5KfCdrPSBBy2rvO-lkJ3Nf5FvaBFDaBct8zPKKsCts4LpfffPSkoQS1Q3JbDTYgxwRg7UCo0PJun47jhfN6"/>
              </div>
              <p class="mt-sm font-label-sm text-label-sm text-secondary flex items-center gap-xs">
                <span class="material-symbols-outlined text-[16px]">verified</span>
                ชำระเงินผ่าน QR Code เรียบร้อยแล้ว
              </p>
            </div>
          </section>
        </div>

        <!-- Right Column: Customer Info -->
        <div class="xl:col-span-4 flex flex-col gap-gutter">
          <!-- Customer Details -->
          <section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md">
            <h3 class="font-label-md text-label-md text-on-surface mb-md border-b border-outline-variant pb-xs flex items-center gap-xs">
              <span class="material-symbols-outlined text-[20px] text-primary">person</span>
              ข้อมูลผู้สั่งซื้อ
            </h3>
            <div class="flex items-start gap-md mb-md">
              <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-primary font-headline-md font-bold">
                {{ orderDetail.customer.initials }}
              </div>
              <div>
                <p class="font-label-md text-label-md text-on-surface font-bold">{{ orderDetail.customer.name }}</p>
                <p class="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-xs mt-1">
                  <span class="material-symbols-outlined text-[16px]">mail</span>
                  {{ orderDetail.customer.email }}
                </p>
                <p class="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-xs mt-1">
                  <span class="material-symbols-outlined text-[16px]">call</span>
                  {{ orderDetail.customer.phone }}
                </p>
              </div>
            </div>
          </section>

          <!-- Shipping Address -->
          <section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md">
            <h3 class="font-label-md text-label-md text-on-surface mb-md border-b border-outline-variant pb-xs flex items-center gap-xs">
              <span class="material-symbols-outlined text-[20px] text-primary">location_on</span>
              ที่อยู่สำหรับจัดส่ง
            </h3>
            <div class="font-body-md text-body-md text-on-surface leading-relaxed">
              <p class="font-medium">{{ orderDetail.address.type }}</p>
              <p class="text-on-surface-variant mt-1" v-html="orderDetail.address.fullAddress.join('<br/>')"></p>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePageMeta({ title: 'รายละเอียดใบสั่งซื้อ - PharmaHub 360' })

interface AdminData {
  terminalId: string
}

const adminData = ref<AdminData>({
  terminalId: 'TM-9942',
})

interface OrderItem {
  name: string
  description: string
  icon: string
  sku: string
  quantity: number
  unitPrice: string
  total: string
}

interface OrderPayment {
  subtotal: string
  shipping: string
  discount: string
  total: string
}

interface OrderCustomer {
  name: string
  initials: string
  email: string
  phone: string
}

interface OrderAddress {
  type: string
  fullAddress: string[]
}

interface OrderData {
  orderNumber: string
  status: string
  placedDate: string
  items: OrderItem[]
  payment: OrderPayment
  customer: OrderCustomer
  address: OrderAddress
}

const orderDetail = ref<OrderData | null>(null)
const isLoading = ref(true)
const fetchError = ref('')

const route = useRoute()

async function fetchOrderDetail() {
  const orderId = route.query.id as string
  if (!orderId) {
    fetchError.value = 'ไม่พบรหัสคำสั่งซื้อ'
    isLoading.value = false
    return
  }

  isLoading.value = true
  fetchError.value = ''
  try {
    const response = await $fetch<{ success: boolean; orderData?: any; message?: string }>(`/api/order-detail?id=${orderId}`)
    if (response && response.success && response.orderData) {
      orderDetail.value = response.orderData
    } else {
      fetchError.value = response.message || 'ไม่สามารถโหลดข้อมูลคำสั่งซื้อได้'
    }
  } catch (err) {
    console.error('Error fetching order detail:', err)
    fetchError.value = 'เกิดข้อผิดพลาดในการดึงข้อมูลจากเซิร์ฟเวอร์'
  } finally {
    isLoading.value = false
  }
}

async function updateStatus(newStatus: string) {
  const orderId = route.query.id as string
  if (!orderId) return
  try {
    const response = await $fetch<{ success: boolean }>('/api/admin/update-order-status', {
      method: 'POST',
      body: { orderId: orderId, status: newStatus }
    })
    if (response && response.success) {
      await fetchOrderDetail()
    }
  } catch (err) {
    console.error('Error updating order status:', err)
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'Pending Shipment': return 'รอดำเนินการ'
    case 'Shipped': return 'จัดส่งแล้ว'
    case 'Completed': return 'ส่งสำเร็จ'
    case 'Cancelled': return 'ยกเลิก'
    default: return status
  }
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Pending Shipment': return 'bg-tertiary-fixed text-tertiary-container'
    case 'Shipped': return 'bg-primary-container text-on-primary-container'
    case 'Completed': return 'bg-secondary-container text-on-secondary-container'
    case 'Cancelled': return 'bg-error-container text-on-error-container'
    default: return 'bg-surface-variant text-on-surface-variant'
  }
}

function goBack() {
  navigateTo('/admin-orders')
}

async function handleLogout() {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    navigateTo('/login')
  } catch (e) {
    console.error('Error logging out:', e)
  }
}

onMounted(() => {
  fetchOrderDetail()
})
</script>