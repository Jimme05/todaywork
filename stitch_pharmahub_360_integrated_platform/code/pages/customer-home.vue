<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({ title: 'PharmaHub 360 - Customer Home' })

interface MedicationCard {
  id: string
  name: string
  dosage: string
  badge: string
  badgeClass: string
  icon: string
  buttonLabel: string
  isActionButton: boolean
}

interface ProductCard {
  id: string
  title: string
  quantity: string
  price: string
  image: string
}

interface SymptomButton {
  id: string
  icon: string
  label: string
}

const customerName = ref('คุณลูกค้า')
const customerConditions = ref<string[]>([])
const cartCount = ref(0)
const headerSearch = ref('')

const medications = ref<MedicationCard[]>([
  {
    id: 'med-1',
    name: 'Loratadine 10mg',
    dosage: '1 เม็ด หลังอาหารเช้า',
    badge: 'ใกล้หมด',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
    icon: 'pill',
    buttonLabel: 'สั่งซื้อเพิ่ม',
    isActionButton: true,
  },
  {
    id: 'med-2',
    name: 'Cetirizine Syrup',
    dosage: '1 ช้อนชา ก่อนนอน',
    badge: 'คงเหลือ 15 วัน',
    badgeClass: 'bg-surface-variant text-on-surface-variant',
    icon: 'medication_liquid',
    buttonLabel: 'ตรวจสอบจำนวน',
    isActionButton: false,
  },
])

const symptoms = ref<SymptomButton[]>([
  { id: 's-1', icon: 'sick', label: 'ไข้หวัด' },
  { id: 's-2', icon: 'coronavirus', label: 'ภูมิแพ้' },
  { id: 's-3', icon: 'water_drop', label: 'ตาแห้ง' },
  { id: 's-4', icon: 'gastroenterology', label: 'ทางเดินอาหาร' },
  { id: 's-5', icon: 'local_pharmacy', label: 'ปฐมพยาบาล' },
  { id: 's-6', icon: 'grid_view', label: 'ดูทั้งหมด' },
])

const products = ref<ProductCard[]>([
  {
    id: 'P003',
    title: 'ยาแก้แพ้ Cetirizine 10mg (Zyrtec)',
    quantity: 'กล่อง (7 เม็ด)',
    price: '฿75.00',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA231HmgwrInRuI1yJwNjuxs72hWrUUiyW1J3ur5b7sOfJJqWfa6_vvwZ8TXoDmZsh2LXA-G19lx75t_oo0tjhC7-TuGNYfbw5KfEUPmWAtHoeXjqH8endMfGTbXtH0ZXDPRCXBZNsez3h5oSaoJdI3hhRvJdheo3w8GyQPAzq7VjefUElntc-SOcHCaV7TiirKEpQWbzt0YsPYB06AGQHJQ9Uf0x84ALEoq7SLzZuzDe0cMO5kSAKxZZaeKA1MvrbJNjEbdSz1TtyA',
  },
  {
    id: 'P005',
    title: 'น้ำเกลือล้างจมูก Saline Spray (Sterimar)',
    quantity: 'กระป๋อง 100ml',
    price: '฿185.00',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHXNCb0Lz-i5xQ_wuQJdzF0tVttlMTjNZ_cK_iwDpumZQxRfO5_6BekIheqYnnQ3n7fbXoM38ocnvPV2_OYxv4It46lb49qyAu7fMGhci3M4DQ7dl1mwgC0L_L0XlKdTLJcNel72D0T33NdwYZi_Mf6G9pCWgQzjFedF_VBKbI_FhuPIFJyAsvDaY6ll-1MNC1Ggh0PKEkDs-RxweHoGvh1553dj8DoK0XZ1LWgSmw-4EhHF_ruONvnM_X19FyQ61O-A7kcUiSAFNA',
  },
  {
    id: 'P006',
    title: 'วิตามินซี 1000mg (Blackmores)',
    quantity: 'กล่อง (30 เม็ด)',
    price: '฿320.00',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDiMv8FQOQ_OcpoTcbSCIrOP4WbEk7gsBT0qRt5WqBnIKZXsKPOnjXABCqeyzssZLfKJ5XcvcK85fr6zS_J9SQdf0LZOfsLvfzaIe7CFncNk13qgpjWzTZsy3BvqaQ3r0o6A0SMejn5-OrSZWqrfVgUKGb_8NEFta4JGI-5u5P1qtxIKkesufjGGKZx46a_T9xa1FmnESbsa9NNOgF48ezhVRUjY6zMguCW4qO70_q2zhNXcgtKiHnZI1hKRVnAAu_MGp6u8ZUhGJ1P',
  },
])

function navigateToSymptom(label: string) {
  if (label === 'ดูทั้งหมด') {
    navigateTo('/symptom-checker');
  } else {
    navigateTo(`/symptom-checker?search=${encodeURIComponent(label)}`);
  }
}

function handleSearch() {
  if (headerSearch.value.trim()) {
    navigateTo(`/symptom-checker?search=${encodeURIComponent(headerSearch.value.trim())}`);
  }
}

function loadCart() {
  try {
    const rawCart = localStorage.getItem('pharmahub_cart');
    if (rawCart) {
      const parsed = JSON.parse(rawCart);
      const totalItems = parsed.reduce((acc: number, item: any) => acc + item.qty, 0);
      cartCount.value = totalItems;
    } else {
      cartCount.value = 0;
    }
  } catch (e) {
    console.error('Error loading cart:', e);
  }
}

async function fetchProfile() {
  const session = useCookie('pharmahub_session');
  const customerId = session.value || 'C001';
  try {
    const response = await $fetch<{ success: boolean; customer?: any }>(`/api/customer?id=${customerId}`);
    if (response && response.success && response.customer) {
      customerName.value = response.customer.alias || 'คุณลูกค้า';
      customerConditions.value = response.customer.healthConditions || [];
    }
  } catch (e) {
    console.error('Error fetching customer profile:', e);
  }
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
  fetchProfile();
  loadCart();
});
</script>

<template>
  <div class="bg-background text-on-background antialiased min-h-screen flex flex-col font-body-md">
    <nav class="fixed top-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 bg-surface border-b border-outline-variant">
      <div class="flex items-center gap-md">
        <NuxtLink to="/customer-home" class="text-headline-md font-headline-md text-primary font-bold">PharmaHub 360</NuxtLink>
        <div class="hidden md:flex items-center bg-surface-container-low rounded-full px-sm py-xs border border-outline-variant focus-within:border-primary transition-colors w-[240px]">
          <span class="material-symbols-outlined text-outline text-[20px] mr-xs">search</span>
          <input 
            class="bg-transparent border-none focus:ring-0 text-body-sm w-full p-0" 
            placeholder="ค้นหาอาการหรือตัวยา..." 
            type="text" 
            v-model="headerSearch"
            @keyup.enter="handleSearch"
          />
        </div>
      </div>
      <div class="hidden md:flex items-center gap-lg">
        <NuxtLink to="/order-history" class="text-on-surface-variant font-label-md hover:text-primary transition-colors">ประวัติการสั่งซื้อ</NuxtLink>
        <NuxtLink to="/symptom-checker" class="text-on-surface-variant font-label-md hover:text-primary transition-colors">เช็คอาการเจ็บป่วย</NuxtLink>
      </div>
      <div class="flex items-center gap-sm md:gap-md">
        <NuxtLink to="/symptom-checker" class="text-on-surface-variant hover:text-primary transition-colors w-10 h-10 flex items-center justify-center rounded-full relative">
          <span class="material-symbols-outlined">shopping_cart</span>
          <span v-if="cartCount > 0" class="absolute top-1 right-1 bg-error text-on-error text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{{ cartCount }}</span>
        </NuxtLink>
        <button @click="handleLogout" class="text-on-surface-variant hover:text-error transition-colors w-10 h-10 flex items-center justify-center rounded-full bg-surface-container-low overflow-hidden border border-outline-variant" title="ออกจากระบบ">
          <span class="material-symbols-outlined text-[20px]">logout</span>
        </button>
      </div>
    </nav>

    <main class="flex-1 w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop pt-[88px] pb-xl flex flex-col gap-xl">
      <header class="flex flex-col gap-xs mt-md">
        <h1 class="font-display-lg text-display-lg text-primary tracking-tight">สวัสดี{{ customerName }}</h1>
        <p class="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          พร้อมดูแลสุขภาพของคุณวันนี้ ดูรายการยาประจำตัวและคำแนะนำพิเศษที่เราเตรียมไว้สำหรับคุณ
        </p>
        <div v-if="customerConditions.length > 0" class="flex flex-wrap gap-xs items-center mt-xs">
          <span class="font-label-sm text-label-sm text-on-surface-variant mr-xs">โรคประจำตัว/อาการแพ้ของคุณ:</span>
          <span v-for="cond in customerConditions" :key="cond" class="px-xs py-[2px] bg-error-container text-on-error-container font-label-sm text-label-sm rounded-full border border-error/20">{{ cond }}</span>
        </div>
      </header>

      <section class="flex flex-col gap-md">
        <div class="flex justify-between items-end">
          <h2 class="font-headline-md text-headline-md text-on-background">ยาประจำตัวของคุณ</h2>
          <a class="font-label-md text-label-md text-primary hover:underline" href="#">ดูทั้งหมด</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          <div v-for="med in medications" :key="med.id" class="bg-surface border border-outline-variant rounded-xl p-md flex flex-col gap-sm hover:shadow-[0px_4px_12px_rgba(30,58,138,0.05)] transition-all group">
            <div class="flex justify-between items-start">
              <div class="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary">
                <span :class="['material-symbols-outlined fill text-[24px]']">{{ med.icon }}</span>
              </div>
              <span :class="['px-2 py-1 rounded-full font-label-sm text-label-sm', med.badgeClass]">{{ med.badge }}</span>
            </div>
            <div>
              <h3 class="font-label-md text-label-md text-on-background">{{ med.name }}</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant">{{ med.dosage }}</p>
            </div>
            <button 
              :class="med.isActionButton ? 'mt-xs w-full bg-primary text-on-primary font-label-md text-label-md py-2 rounded-lg opacity-90 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-xs min-h-[44px]' : 'mt-xs w-full border border-outline text-primary font-label-md text-label-md py-2 rounded-lg hover:bg-surface-container-low transition-colors flex items-center justify-center gap-xs min-h-[44px]'"
              @click="med.isActionButton ? navigateToSymptom('ภูมิแพ้') : null"
            >
              <span class="material-symbols-outlined text-[18px]">autorenew</span>
              {{ med.buttonLabel }}
            </button>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-md bg-surface-container-low -mx-margin-mobile px-margin-mobile py-lg md:mx-0 md:px-lg md:rounded-xl">
        <h2 class="font-headline-md text-headline-md text-on-background">ค้นหาตามอาการ</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-sm">
          <button 
            v-for="symptom in symptoms" 
            :key="symptom.id" 
            class="flex flex-col items-center justify-center gap-xs p-sm bg-surface border border-outline-variant rounded-xl hover:border-primary hover:text-primary transition-colors text-on-surface-variant min-h-[88px]"
            @click="navigateToSymptom(symptom.label)"
          >
            <span class="material-symbols-outlined text-[32px]">{{ symptom.icon }}</span>
            <span class="font-label-sm text-label-sm">{{ symptom.label }}</span>
          </button>
        </div>
      </section>

      <section class="flex flex-col gap-md">
        <h2 class="font-headline-md text-headline-md text-on-background">แนะนำสำหรับคุณ</h2>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-sm md:gap-gutter">
          <div v-for="product in products" :key="product.id" class="bg-surface border border-outline-variant rounded-xl overflow-hidden flex flex-col hover:shadow-[0px_4px_12px_rgba(30,58,138,0.05)] transition-shadow group relative">
            <div class="absolute top-2 right-2 z-10 bg-surface-container-highest w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:text-primary transition-colors">
              <span class="material-symbols-outlined text-[18px]">favorite</span>
            </div>
            <div class="aspect-square bg-surface-container-lowest w-full relative overflow-hidden" :style="{ backgroundImage: `url('${product.image}')`, backgroundSize: 'cover', backgroundPosition: 'center' }">
            </div>
            <div class="p-sm flex flex-col flex-1">
              <h3 class="font-label-md text-label-md text-on-background line-clamp-2">{{ product.title }}</h3>
              <p class="font-body-sm text-body-sm text-outline mt-xs line-clamp-1">{{ product.quantity }}</p>
              <div class="mt-auto pt-md flex justify-between items-center">
                <span class="font-headline-md text-headline-md text-primary">{{ product.price }}</span>
                <button 
                  class="w-8 h-8 rounded-full bg-surface-container-highest text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors"
                  @click="navigateToSymptom('ภูมิแพ้')"
                >
                  <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
