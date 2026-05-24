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
        <NuxtLink class="flex items-center gap-sm px-md py-sm bg-secondary-container text-on-secondary-container rounded-xl scale-95 transition-transform duration-150 shadow-sm" to="/admin-inventory">
          <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">inventory_2</span>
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
          <h1 class="font-display-md text-display-md text-primary font-bold">คลังสินค้าอัจฉริยะ (Smart Inventory)</h1>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">ตรวจสอบระดับคลังสินค้า การแจ้งเตือนสินค้าหมด และลอตสินค้าใกล้หมดอายุ</p>
        </div>
      </header>

      <!-- Alert Banners Section -->
      <section class="flex flex-col gap-sm mb-lg">
        <!-- Stock Out Alerts -->
        <div v-for="outProd in outOfStockProducts" :key="outProd.id" class="bg-error-container text-on-error-container p-md rounded-xl border border-error/20 flex items-start gap-sm">
          <span class="material-symbols-outlined text-[28px] text-error shrink-0">warning</span>
          <div>
            <h4 class="font-label-md text-label-md font-bold">แจ้งเตือนสินค้าหมดสต็อก!</h4>
            <p class="text-body-sm mt-xs">สินค้า <strong>{{ outProd.name }} ({{ outProd.id }})</strong> ระดับสต็อก = 0 กล่อง กรุณาทำการเติมสต็อกสินค้าโดยเร็ว</p>
          </div>
        </div>

        <!-- Expiry Alerts -->
        <div v-for="expProd in expiringSoonProducts" :key="expProd.id" class="bg-warning-container text-on-warning-container p-md rounded-xl border border-warning/20 flex items-start gap-sm">
          <span class="material-symbols-outlined text-[28px] text-warning shrink-0">hourglass_bottom</span>
          <div>
            <h4 class="font-label-md text-label-md font-bold text-warning-container-on">แจ้งเตือนวันหมดอายุ!</h4>
            <p class="text-body-sm mt-xs">สินค้า <strong>{{ expProd.name }} ({{ expProd.id }})</strong> มีลอตที่จะหมดอายุในอีก {{ expProd.daysLeft }} วัน (วันหมดอายุ: {{ expProd.expiryDate }})</p>
          </div>
        </div>
      </section>

      <!-- Search & Filters -->
      <section class="flex flex-col md:flex-row md:items-center justify-between gap-md mb-md">
        <div class="relative w-full max-w-[280px]">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant text-[20px]">search</span>
          <input 
            class="w-full bg-surface-container-low border border-outline-variant rounded-full py-sm pl-10 pr-md font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
            placeholder="ค้นหาชื่อสินค้า หรือ รหัสสินค้า..." 
            type="text" 
            v-model="searchQuery"
          />
        </div>
      </section>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex flex-col items-center justify-center py-20 gap-md relative">
        <span class="animate-spin material-symbols-outlined text-[36px] text-primary">progress_activity</span>
        <p class="text-on-surface-variant">กำลังโหลดข้อมูลคลังสินค้า...</p>
      </div>

      <!-- Inventory Table -->
      <div v-else class="overflow-x-auto border border-outline-variant rounded-xl bg-surface-container-lowest">
        <table class="min-w-full divide-y divide-outline-variant">
          <thead class="bg-surface-container-low">
            <tr>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">รหัสสินค้า</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">ชื่อสินค้า</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">หมวดหมู่</th>
              <th class="px-6 py-4 text-right font-label-md text-label-md text-on-surface-variant" scope="col">ราคาขาย</th>
              <th class="px-6 py-4 text-right font-label-md text-label-md text-on-surface-variant" scope="col">คงเหลือ</th>
              <th class="px-6 py-4 text-left font-label-md text-label-md text-on-surface-variant" scope="col">วันหมดอายุ</th>
              <th class="px-6 py-4 text-center font-label-md text-label-md text-on-surface-variant" scope="col">จัดการคลัง</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant bg-surface-container-lowest">
            <tr 
              v-for="product in filteredProducts" 
              :key="product.id"
              :class="['transition-colors', product.stock === 0 ? 'bg-error-container/10 hover:bg-error-container/20' : 'hover:bg-surface-container-low']"
            >
              <td class="px-6 py-4 whitespace-nowrap font-code-md text-code-md text-on-background font-bold">{{ product.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface">
                <div>
                  <p class="font-bold">{{ product.name }}</p>
                  <p class="text-on-surface-variant text-[11px]">{{ product.brand }}</p>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{{ product.category }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right font-label-md text-label-md text-primary">฿{{ product.price.toFixed(2) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right font-body-sm text-body-sm">
                <span v-if="product.stock === 0" class="text-error font-bold px-sm py-[2px] bg-error-container/30 border border-error/20 rounded-full text-[11px]">สินค้าหมด</span>
                <span v-else-if="product.stock < 5" class="text-warning font-bold px-sm py-[2px] bg-warning-container/30 border border-warning/20 rounded-full text-[11px]">สต็อกต่ำ ({{ product.stock }})</span>
                <span v-else>{{ product.stock }} {{ product.unit }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap font-body-sm text-body-sm">
                <span 
                  v-if="isExpiringSoon(product.expiryDate)" 
                  class="text-warning font-bold px-xs py-[2px] bg-warning-container/30 border border-warning/20 rounded text-[11px] flex items-center gap-[2px] w-fit"
                >
                  <span class="material-symbols-outlined text-[12px]">warning</span>
                  {{ product.expiryDate }}
                </span>
                <span v-else>{{ product.expiryDate || '—' }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <button 
                  @click="restockItem(product.id)" 
                  class="bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container text-body-xs font-label-sm py-1.5 px-3 rounded-lg transition-all font-bold active:scale-[0.98]"
                >
                  เติมสต็อก (+50)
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

definePageMeta({ title: 'Admin Inventory - PharmaHub 360' })

const isLoading = ref(true)
const products = ref<any[]>([])
const searchQuery = ref('')

async function fetchProducts() {
  isLoading.value = true
  try {
    const response = await $fetch<{ success: boolean; products: any[] }>('/api/admin/products')
    if (response && response.success && response.products) {
      products.value = response.products
    }
  } catch (err) {
    console.error('Error fetching inventory products:', err)
  } finally {
    isLoading.value = false
  }
}

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return products.value

  return products.value.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.id.toLowerCase().includes(q) ||
    (p.brand && p.brand.toLowerCase().includes(q))
  )
})

// Stock alerts (stock === 0)
const outOfStockProducts = computed(() => {
  return products.value.filter(p => p.stock === 0)
})

// Expiry alerts (expiring within 30 days from 2026-05-24)
const expiringSoonProducts = computed(() => {
  const today = new Date('2026-05-24')
  return products.value
    .filter(p => {
      if (!p.expiryDate || p.expiryDate === '—') return false
      const exp = new Date(p.expiryDate)
      const diffTime = exp.getTime() - today.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return diffDays > 0 && diffDays <= 30
    })
    .map(p => {
      const exp = new Date(p.expiryDate)
      const diffTime = exp.getTime() - today.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return {
        ...p,
        daysLeft: diffDays
      }
    })
})

function isExpiringSoon(expiryDateStr: string): boolean {
  if (!expiryDateStr || expiryDateStr === '—') return false
  const exp = new Date(expiryDateStr)
  const today = new Date('2026-05-24')
  const diffTime = exp.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays > 0 && diffDays <= 30
}

async function restockItem(productId: string) {
  try {
    const response = await $fetch<{ success: boolean; newStock: number }>('/api/admin/restock-product', {
      method: 'POST',
      body: { productId: productId, amount: 50 }
    })
    if (response && response.success) {
      // Find item in products array and update
      const prod = products.value.find(p => p.id === productId)
      if (prod) {
        prod.stock = response.newStock
      }
    }
  } catch (err) {
    console.error('Error restocking product:', err)
  }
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
  fetchProducts()
})
</script>

<style scoped>
.text-warning-container-on {
  color: #7d5a00;
}
</style>
