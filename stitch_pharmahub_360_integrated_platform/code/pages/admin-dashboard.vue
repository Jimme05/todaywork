<template>
  <div class="bg-surface text-on-surface font-body-md min-h-screen flex antialiased">
    <!-- SideNavBar -->
    <aside class="fixed left-0 top-0 h-screen w-72 bg-surface-container-low border-r border-outline-variant flex flex-col py-lg px-xs z-40 hidden md:flex">
      <div class="px-md mb-xl">
        <h1 class="font-headline-md text-headline-md font-bold text-primary mb-base">Admin Panel</h1>
        <p class="font-label-sm text-label-sm text-on-surface-variant">Terminal ID: TM-9942</p>
      </div>
      <nav class="flex-1 flex flex-col gap-xs px-xs">
        <NuxtLink class="flex items-center gap-sm px-md py-sm bg-secondary-container text-on-secondary-container rounded-xl scale-95 transition-transform duration-150 shadow-sm" to="/admin-dashboard">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">dashboard</span>
          <span class="font-label-md text-label-md">Dashboard</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-orders">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">receipt_long</span>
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
          <h1 class="font-display-md text-display-md text-primary font-bold">แดชบอร์ดภาพรวม</h1>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">สรุปยอดขายและการบริหารจัดการร้านประจำวัน</p>
        </div>
        <button @click="fetchData" class="px-md py-sm border border-outline text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container transition-colors min-h-[40px] flex items-center gap-xs">
          <span class="material-symbols-outlined text-[18px]">refresh</span> รีเฟรช
        </button>
      </header>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 gap-md">
        <span class="animate-spin material-symbols-outlined text-[48px] text-primary">progress_activity</span>
        <p class="text-on-surface-variant font-body-lg">กำลังโหลดข้อมูลแอดมิน...</p>
      </div>

      <div v-else class="flex flex-col gap-lg">
        <!-- Metrics cards row -->
        <section class="grid grid-cols-1 md:grid-cols-3 gap-md">
          <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm">
            <div class="flex justify-between items-center text-primary">
              <span class="font-label-md text-label-md text-on-surface-variant">ยอดขายทั้งหมด</span>
              <span class="material-symbols-outlined text-[24px]">payments</span>
            </div>
            <h2 class="font-headline-lg text-headline-lg text-primary">฿{{ totalSales.toFixed(2) }}</h2>
            <p class="text-body-xs text-on-surface-variant">* คำนวณจากทุกคำสั่งซื้อในระบบ</p>
          </div>

          <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm">
            <div class="flex justify-between items-center text-error">
              <span class="font-label-md text-label-md text-on-surface-variant">ออเดอร์รอจัดส่ง (Pending)</span>
              <span class="material-symbols-outlined text-[24px]">pending_actions</span>
            </div>
            <h2 class="font-headline-lg text-headline-lg text-error">{{ pendingOrdersCount }} ออเดอร์</h2>
            <p class="text-body-xs text-on-surface-variant">* ต้องการการบรรจุและอัปเดตจัดส่ง</p>
          </div>

          <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm">
            <div class="flex justify-between items-center text-secondary">
              <span class="font-label-md text-label-md text-on-surface-variant">ออเดอร์ทั้งหมด</span>
              <span class="material-symbols-outlined text-[24px]">receipt_long</span>
            </div>
            <h2 class="font-headline-lg text-headline-lg text-secondary">{{ totalOrdersCount }} รายการ</h2>
            <p class="text-body-xs text-on-surface-variant">* ประวัติคำสั่งซื้อทั้งหมดในร้าน</p>
          </div>
        </section>

        <!-- Charts and New Orders -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <!-- Sales Chart (SVG based) -->
          <div class="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-md">
            <h3 class="font-label-md text-label-md text-on-surface font-bold">กราฟสรุปยอดขายของวันนี้ & ประวัติย้อนหลัง</h3>
            <div class="w-full h-[220px] relative flex items-end pt-sm border-b border-l border-outline-variant">
              <!-- Custom Responsive Bar Chart -->
              <div class="flex-1 flex justify-around items-end h-full px-sm pb-base">
                <div v-for="bar in chartData" :key="bar.date" class="flex flex-col items-center w-full max-w-[40px] group relative h-full justify-end">
                  <div class="absolute -top-8 bg-on-background text-background text-[11px] font-bold px-xs py-[2px] rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                    ฿{{ bar.amount }}
                  </div>
                  <!-- Bar Wrapper with explicit height to resolve CSS percentage collapse -->
                  <div class="w-full h-[140px] flex items-end">
                    <div 
                      class="w-full bg-primary/70 group-hover:bg-primary rounded-t transition-all"
                      :style="{ height: `${Math.max(bar.percentage, 8)}%` }"
                    ></div>
                  </div>
                  <span class="text-[10px] text-on-surface-variant truncate w-full text-center mt-xs">{{ bar.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Pending Order Alert Box (Newest Pending) -->
          <div class="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-md">
            <h3 class="font-label-md text-label-md text-on-surface font-bold">คำสั่งซื้อที่รอดำเนินการล่าสุด</h3>
            <div class="flex-1 flex flex-col gap-sm justify-center">
              <div v-if="newestPending" class="p-md bg-tertiary-container text-on-tertiary-container border border-tertiary/20 rounded-xl flex flex-col gap-sm">
                <div class="flex items-center gap-xs">
                  <span class="material-symbols-outlined text-[20px] text-secondary">notifications_active</span>
                  <span class="font-label-sm text-label-sm font-bold">มีออเดอร์รอจัดส่ง!</span>
                </div>
                <div>
                  <p class="font-label-md text-label-md">คุณ {{ newestPending.customerAlias }}</p>
                  <p class="text-body-xs font-code-md">รหัสสั่งซื้อ: {{ newestPending.id }}</p>
                  <p class="text-body-xs">มูลค่าคำสั่งซื้อ: ฿{{ newestPending.total.toFixed(2) }}</p>
                </div>
                <NuxtLink :to="`/admin-order-detail?id=${newestPending.id}`" class="w-full bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container font-label-sm text-label-sm py-2 rounded-lg text-center font-bold transition-colors">
                  ตรวจสอบและจัดส่ง
                </NuxtLink>
              </div>
              <div v-else class="text-center py-8 text-on-surface-variant flex flex-col items-center gap-xs">
                <span class="material-symbols-outlined text-[40px] text-outline">done_all</span>
                <p class="font-body-sm">จัดส่งสินค้าครบถ้วนหมดแล้ว!</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- Slide-in Popup Alert for New Orders (Triggered if any pending order is newly loaded) -->
    <transition name="slide-fade">
      <div 
        v-if="showPopupAlert && newestPending" 
        class="fixed top-6 right-6 z-50 max-w-sm w-full bg-error-container text-on-error-container shadow-xl border border-error/20 rounded-xl p-md flex gap-sm items-start animate-[pulse_2s_infinite]"
      >
        <span class="material-symbols-outlined text-error text-[28px] shrink-0">warning</span>
        <div class="flex-1 min-w-0">
          <h4 class="font-label-md text-label-md font-bold">แจ้งเตือนคำสั่งซื้อใหม่!</h4>
          <p class="text-body-sm mt-xs">มีคำสั่งซื้อใหม่จาก <strong>คุณ{{ newestPending.customerAlias }}</strong> ({{ newestPending.id }})</p>
          <p class="text-body-xs text-on-error-container/80 mt-[2px]">สถานะ: Pending • ยอดชำระ: ฿{{ newestPending.total.toFixed(2) }}</p>
          <div class="flex gap-sm mt-sm">
            <button @click="viewPendingDetail(newestPending.id)" class="bg-error text-on-error font-label-sm text-label-sm py-1.5 px-3 rounded-lg font-bold hover:bg-error/90 transition-colors">
              จัดการทันที
            </button>
            <button @click="showPopupAlert = false" class="text-on-error-container hover:underline font-label-sm text-label-sm py-1.5 px-1">
              ปิด
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({ title: 'Admin Overview - PharmaHub 360' })

const isLoading = ref(true)
const ordersList = ref<any[]>([])

const totalSales = ref(0)
const pendingOrdersCount = ref(0)
const totalOrdersCount = ref(0)
const newestPending = ref<any | null>(null)
const showPopupAlert = ref(false)

interface ChartBar {
  date: string
  label: string
  amount: number
  percentage: number
}
const chartData = ref<ChartBar[]>([])

async function fetchData() {
  isLoading.value = true
  try {
    const response = await $fetch<{ success: boolean; orders: any[] }>('/api/admin/orders')
    if (response && response.success && response.orders) {
      ordersList.value = response.orders
      totalOrdersCount.value = response.orders.length

      // Calculations
      pendingOrdersCount.value = response.orders.filter(o => o.status === 'pending').length
      totalSales.value = response.orders.reduce((acc, o) => acc + (o.total || 0), 0)

      // Find the newest pending order for the alert box & popup
      const pendingList = response.orders.filter(o => o.status === 'pending')
      if (pendingList.length > 0) {
        // Since orders API sorts desc by date, the first one is the newest pending
        newestPending.value = pendingList[0]
        showPopupAlert.value = true
      } else {
        newestPending.value = null
        showPopupAlert.value = false
      }

      // Group Sales by Date for Chart (Last 7 dates)
      const salesMap: Record<string, number> = {}
      response.orders.forEach(o => {
        const dateStr = o.date || 'Unknown'
        salesMap[dateStr] = (salesMap[dateStr] || 0) + o.total
      })

      // Generate last 7 days chart bars
      const today = new Date()
      const dates: ChartBar[] = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(today.getDate() - i)
        const dateKey = d.toISOString().split('T')[0]
        const amount = salesMap[dateKey] || 0
        const formattedLabel = d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
        dates.push({
          date: dateKey,
          label: formattedLabel,
          amount: amount,
          percentage: 0
        })
      }

      const maxAmount = Math.max(...dates.map(d => d.amount), 1)
      dates.forEach(d => {
        d.percentage = (d.amount / maxAmount) * 100
      })

      chartData.value = dates
    }
  } catch (err) {
    console.error('Error fetching admin dashboard data:', err)
  } finally {
    isLoading.value = false
  }
}

function viewPendingDetail(orderId: string) {
  showPopupAlert.value = false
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
  fetchData()
})
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}
.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>
