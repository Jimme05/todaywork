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
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-orders">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">receipt_long</span>
          <span class="font-label-md text-label-md">Order Queue</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm text-on-surface-variant hover:bg-surface-container-high transition-all rounded-xl" to="/admin-inventory">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">inventory_2</span>
          <span class="font-label-md text-label-md">Inventory</span>
        </NuxtLink>
        <NuxtLink class="flex items-center gap-sm px-md py-sm bg-secondary-container text-on-secondary-container rounded-xl scale-95 transition-transform duration-150 shadow-sm" to="/admin-crm">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">group</span>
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
          <h1 class="font-display-md text-display-md text-primary font-bold">ข้อมูลลูกค้า (Customer CRM)</h1>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">ดูแลและติดตามการใช้ยาของลูกค้ากลุ่มเสี่ยงและระบบดูแลติดตามผู้ป่วยทางไกล (Telepharmacy)</p>
        </div>
      </header>

      <!-- CRM Alerts / Telepharmacy Trigger -->
      <section v-if="telepharmacyTarget" class="bg-primary-container text-on-primary-container p-md rounded-xl border border-primary/20 flex gap-sm items-center mb-md">
        <span class="material-symbols-outlined text-[28px] text-primary shrink-0 animate-bounce">contact_phone</span>
        <div class="flex-grow">
          <h4 class="font-label-md text-label-md font-bold">กำลังติดต่อผู้ป่วยทางไกล (Telepharmacy)</h4>
          <p class="text-body-sm mt-xs">ระบบกำลังทำการเชื่อมต่อสายวีดีโอคอลเพื่อติดตามผลการใช้ยากับ <strong>คุณ{{ telepharmacyTarget.alias }}</strong> (โรคประจำตัว: {{ telepharmacyTarget.conditions.join(', ') || 'ไม่มี' }})</p>
        </div>
        <button @click="telepharmacyTarget = null" class="px-sm py-xs bg-primary text-on-primary font-label-sm text-label-sm rounded-lg hover:bg-primary-container transition-colors">
          วางสาย
        </button>
      </section>

      <!-- Search & Targets Row -->
      <section class="flex flex-col md:flex-row md:items-center justify-between gap-md mb-md">
        <!-- Target Segments -->
        <div class="flex items-center gap-xs">
          <button 
            @click="filterElderlyGastro = !filterElderlyGastro"
            :class="['px-md py-sm font-label-sm text-label-sm rounded-full border transition-all flex items-center gap-xs min-h-[40px]', filterElderlyGastro ? 'bg-error text-on-error border-error font-bold shadow-sm' : 'border-outline text-on-surface hover:bg-surface-container-high']"
          >
            <span class="material-symbols-outlined text-[18px]">elderly</span>
            กลุ่มผู้สูงอายุระบบทางเดินอาหาร (Telepharmacy Target)
          </button>
        </div>

        <!-- Search Input -->
        <div class="relative w-full max-w-[280px]">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant text-[20px]">search</span>
          <input 
            class="w-full bg-surface-container-low border border-outline-variant rounded-full py-sm pl-10 pr-md font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
            placeholder="ค้นหาลูกค้าตามชื่อ หรือ รหัส..." 
            type="text" 
            v-model="searchQuery"
          />
        </div>
      </section>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 gap-md relative">
        <span class="animate-spin material-symbols-outlined text-[36px] text-primary">progress_activity</span>
        <p class="text-on-surface-variant">กำลังโหลดข้อมูลฐานลูกค้า...</p>
      </div>

      <!-- CRM Table -->
      <div v-else class="overflow-x-auto border border-outline-variant rounded-xl bg-surface-container-lowest">
        <table class="min-w-full divide-y divide-outline-variant">
          <thead class="bg-surface-container-low">
            <tr>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">รหัสลูกค้า</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">ชื่อลูกค้า</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">กลุ่มอายุ</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">โรคประจำตัว/แพ้ยา</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">หมวดหมู่สินค้าที่ซื้อบ่อย</th>
              <th class="px-6 py-4 text-right font-label-md text-label-md text-on-surface-variant" scope="col">ยอดใช้จ่าย</th>
              <th class="px-6 py-4 text-center font-label-md text-label-md text-on-surface-variant" scope="col">ระบบติดตามผล</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant bg-surface-container-lowest">
            <tr v-if="filteredCustomers.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-on-surface-variant font-body-md">
                ไม่พบข้อมูลลูกค้าที่ตรงตามเงื่อนไข
              </td>
            </tr>
            <tr 
              v-for="cust in filteredCustomers" 
              :key="cust.id" 
              :class="['transition-colors hover:bg-surface-container-low', isElderlyGastroTarget(cust) ? 'bg-error-container/5' : '']"
            >
              <td class="px-6 py-4 whitespace-nowrap font-code-md text-code-md text-on-background font-bold">{{ cust.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface">
                <div>
                  <p class="font-bold">{{ cust.alias }}</p>
                  <p class="text-on-surface-variant text-[11px]">เพศ: {{ cust.gender }} • สั่งซื้อล่าสุด: {{ cust.lastOrder || '—' }}</p>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{{ cust.ageGroup }} ปี</td>
              <td class="px-6 py-4 font-body-sm text-body-sm">
                <div class="flex flex-wrap gap-[2px]">
                  <span v-if="(cust.healthConditions || []).length === 0" class="text-outline text-[11px]">ไม่มีข้อมูล</span>
                  <span 
                    v-else 
                    v-for="cond in cust.healthConditions" 
                    :key="cond" 
                    class="px-xs py-[2px] bg-surface-variant text-on-surface-variant border border-outline-variant rounded text-[10px]"
                  >
                    {{ cond }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4 font-body-sm text-body-sm text-on-surface-variant">
                <p class="line-clamp-2 leading-tight text-[12px]">{{ (cust.preferredCategories || []).join(', ') || '—' }}</p>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right font-label-md text-label-md text-primary">
                <div>
                  <p class="font-bold">฿{{ (cust.totalSpent || 0).toLocaleString() }}</p>
                  <p class="text-on-surface-variant text-[11px] font-normal">สั่งแล้ว {{ cust.totalOrders }} ออเดอร์</p>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <button 
                  @click="startTelepharmacy(cust)"
                  :class="['text-body-xs font-label-sm py-1.5 px-3 rounded-lg font-bold transition-all active:scale-[0.98]', isElderlyGastroTarget(cust) ? 'bg-error text-on-error hover:bg-error/90' : 'bg-surface-variant text-on-surface hover:bg-surface-container-high']"
                >
                  Telepharmacy
                </button>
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

definePageMeta({ title: 'Admin CRM - PharmaHub 360' })

const isLoading = ref(true)
const customers = ref<any[]>([])
const searchQuery = ref('')
const filterElderlyGastro = ref(false)

const telepharmacyTarget = ref<{ alias: string; conditions: string[] } | null>(null)

async function fetchCustomers() {
  isLoading.value = true
  try {
    const response = await $fetch<{ success: boolean; customers: any[] }>('/api/admin/customers')
    if (response && response.success && response.customers) {
      customers.value = response.customers
    }
  } catch (err) {
    console.error('Error fetching admin CRM customers:', err)
  } finally {
    isLoading.value = false
  }
}

function isElderlyGastroTarget(cust: any): boolean {
  const isElderly = cust.ageGroup === '55+'
  const preferred = cust.preferredCategories || []
  const hasGastroPref = preferred.includes('อาหารเสริมระบบทางเดินอาหาร') || preferred.includes('ยาระบบทางเดินอาหาร')
  const conditions = cust.healthConditions || []
  const hasGastroCond = conditions.includes('ท้องผูกเรื้อรัง')
  return isElderly && (hasGastroPref || hasGastroCond)
}

const filteredCustomers = computed(() => {
  let list = customers.value

  // Target Filter
  if (filterElderlyGastro.value) {
    list = list.filter(isElderlyGastroTarget)
  }

  // Search Filter
  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(c => 
      c.alias.toLowerCase().includes(q) || 
      c.id.toLowerCase().includes(q)
    )
  }

  return list
})

function startTelepharmacy(customer: any) {
  telepharmacyTarget.value = {
    alias: customer.alias,
    conditions: customer.healthConditions || []
  }
  // Scroll to top to see phone overlay
  window.scrollTo({ top: 0, behavior: 'smooth' })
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
  fetchCustomers()
})
</script>
