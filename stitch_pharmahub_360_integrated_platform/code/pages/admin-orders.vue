<template>
  <div class="bg-surface text-on-surface font-body-md min-h-screen flex antialiased">
    <!-- SideNavBar -->
    <aside class="fixed left-0 top-0 h-screen w-72 bg-surface-container-low border-r border-outline-variant flex flex-col py-lg px-xs z-40 hidden md:flex">
      <div class="px-md mb-xl">
        <h1 class="font-headline-md text-headline-md font-bold text-primary mb-base">Admin Panel</h1>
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
      <header class="flex justify-between items-center mb-lg pb-sm border-b border-outline-variant">
        <div>
          <h1 class="font-display-md text-display-md text-primary font-bold">รายการคำสั่งซื้อ (Order Queue)</h1>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">จัดการคิวสั่งซื้อ สถานะการจัดส่ง และการชำระเงินของลูกค้า</p>
        </div>
      </header>

      <!-- Filters & Search Bar -->
      <section class="flex flex-col md:flex-row md:items-center justify-between gap-md mb-md">
        <!-- Status Tabs -->
        <div class="flex flex-wrap gap-xs bg-surface-container-low p-[4px] rounded-xl border border-outline-variant">
          <button 
            v-for="tab in filterTabs" 
            :key="tab.value"
            @click="activeStatusFilter = tab.value"
            :class="['px-md py-xs font-label-sm text-label-sm rounded-lg transition-all', activeStatusFilter === tab.value ? 'bg-primary text-on-primary font-bold shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-high']"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Search input -->
        <div class="relative w-full max-w-[280px]">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant text-[20px]">search</span>
          <input 
            class="w-full bg-surface-container-low border border-outline-variant rounded-full py-sm pl-10 pr-md font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
            placeholder="ค้นหาตามรหัสสั่งซื้อ หรือ ชื่อลูกค้า..." 
            type="text" 
            v-model="searchQuery"
          />
        </div>
      </section>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 gap-md relative">
        <span class="animate-spin material-symbols-outlined text-[36px] text-primary">progress_activity</span>
        <p class="text-on-surface-variant">กำลังโหลดข้อมูลคิวสั่งซื้อ...</p>
      </div>

      <!-- Orders List -->
      <div v-else class="overflow-x-auto border border-outline-variant rounded-xl bg-surface-container-lowest">
        <table class="min-w-full divide-y divide-outline-variant">
          <thead class="bg-surface-container-low">
            <tr>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">รหัสออเดอร์</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">ผู้สั่งซื้อ</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">วันที่สั่งซื้อ</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">จำนวนชิ้น</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">ยอดรวม</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">สถานะ</th>
              <th class="relative px-6 py-4" scope="col"><span class="sr-only">จัดการ</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant bg-surface-container-lowest">
            <tr v-if="filteredOrders.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-on-surface-variant font-body-md">
                ไม่พบรายการคำสั่งซื้อที่ตรงตามเงื่อนไข
              </td>
            </tr>
            <tr v-for="order in filteredOrders" :key="order.id" class="hover:bg-surface-container-low transition-colors">
              <td class="px-6 py-4 whitespace-nowrap font-code-md text-code-md text-on-background font-bold">{{ order.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface">{{ order.customerAlias }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{{ order.date }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{{ order.itemCount }} ชิ้น</td>
              <td class="px-6 py-4 whitespace-nowrap font-label-md text-label-md text-primary">฿{{ order.total.toFixed(2) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['inline-flex items-center px-3 py-1 rounded-full font-label-sm text-label-sm border border-outline-variant/30', getStatusClass(order.status)]">
                  {{ getStatusLabel(order.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <button @click="viewDetail(order.id)" class="text-primary font-label-md text-label-md hover:underline font-bold">จัดการออเดอร์</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

definePageMeta({ title: 'Admin Orders Queue - PharmaHub 360' })

const isLoading = ref(true)
const orders = ref<any[]>([])
const searchQuery = ref('')
const activeStatusFilter = ref('all')

const filterTabs = [
  { label: 'ทั้งหมด', value: 'all' },
  { label: 'รอดำเนินการ', value: 'pending' },
  { label: 'จัดส่งแล้ว', value: 'shipped' },
  { label: 'ส่งสำเร็จ', value: 'delivered' },
  { label: 'ยกเลิก', value: 'cancelled' }
]

function getStatusLabel(status: string) {
  switch (status) {
    case 'pending': return 'รอดำเนินการ'
    case 'shipped': return 'จัดส่งแล้ว'
    case 'delivered': return 'ส่งสำเร็จ'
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
  try {
    const response = await $fetch<{ success: boolean; orders: any[] }>('/api/admin/orders')
    if (response && response.success && response.orders) {
      orders.value = response.orders
    }
  } catch (err) {
    console.error('Error fetching admin orders list:', err)
  } finally {
    isLoading.value = false
  }
}

const filteredOrders = computed(() => {
  let list = orders.value

  // Status Filter
  if (activeStatusFilter.value !== 'all') {
    list = list.filter(o => o.status === activeStatusFilter.value)
  }

  // Search filter
  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(o => 
      o.id.toLowerCase().includes(q) || 
      o.customerAlias.toLowerCase().includes(q)
    )
  }

  return list
})

function viewDetail(orderId: string) {
  navigateTo(`/admin-order-detail?id=${orderId}`)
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
  fetchOrders()
})
</script>
