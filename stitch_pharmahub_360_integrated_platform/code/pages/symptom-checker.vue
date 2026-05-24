<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'

definePageMeta({ title: 'PharmaHub 360 - Symptom Checker' })

interface SymptomResult {
  code: string
  title: string
  description: string
  icon: string
}

interface AdviceItem {
  icon: string
  text: string
  iconColorClass: string
}

interface ProductCard {
  id: string
  productCode: string
  title: string
  price: string
  rawPrice: number
  name: string
  imageSrc: string
  imageAlt: string
  badgeText: string
  badgeClass: string
  badgeWrapperClass: string
  buttonLabel: string
  buttonClasses: string
  disabled?: boolean
}

const route = useRoute()
const symptomSearch = ref('')
const isLoading = ref(false)

const symptomResult = ref<SymptomResult>({
  code: 'AI-Symptom',
  title: 'เตรียมความพร้อม...',
  description: 'กำลังโหลดข้อมูลอาการ...',
  icon: 'hourglass_empty',
})

const adviceItems = ref<AdviceItem[]>([])
const productCards = ref<ProductCard[]>([])

// Cart state
const cartItems = ref<any[]>([])
const isCartOpen = ref(false)
const isCheckoutLoading = ref(false)
const checkoutMessage = ref('')

const cartCount = computed(() => {
  return cartItems.value.reduce((acc, item) => acc + item.qty, 0)
})

const cartSubtotal = computed(() => {
  return cartItems.value.reduce((acc, item) => acc + (item.price * item.qty), 0)
})

function getProductImage(id: string): string {
  const images: Record<string, string> = {
    P001: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA231HmgwrInRuI1yJwNjuxs72hWrUUiyW1J3ur5b7sOfJJqWfa6_vvwZ8TXoDmZsh2LXA-G19lx75t_oo0tjhC7-TuGNYfbw5KfEUPmWAtHoeXjqH8endMfGTbXtH0ZXDPRCXBZNsez3h5oSaoJdI3hhRvJdheo3w8GyQPAzq7VjefUElntc-SOcHCaV7TiirKEpQWbzt0YsPYB06AGQHJQ9Uf0x84ALEoq7SLzZuzDe0cMO5kSAKxZZaeKA1MvrbJNjEbdSz1TtyA',
    P002: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA231HmgwrInRuI1yJwNjuxs72hWrUUiyW1J3ur5b7sOfJJqWfa6_vvwZ8TXoDmZsh2LXA-G19lx75t_oo0tjhC7-TuGNYfbw5KfEUPmWAtHoeXjqH8endMfGTbXtH0ZXDPRCXBZNsez3h5oSaoJdI3hhRvJdheo3w8GyQPAzq7VjefUElntc-SOcHCaV7TiirKEpQWbzt0YsPYB06AGQHJQ9Uf0x84ALEoq7SLzZuzDe0cMO5kSAKxZZaeKA1MvrbJNjEbdSz1TtyA',
    P003: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA231HmgwrInRuI1yJwNjuxs72hWrUUiyW1J3ur5b7sOfJJqWfa6_vvwZ8TXoDmZsh2LXA-G19lx75t_oo0tjhC7-TuGNYfbw5KfEUPmWAtHoeXjqH8endMfGTbXtH0ZXDPRCXBZNsez3h5oSaoJdI3hhRvJdheo3w8GyQPAzq7VjefUElntc-SOcHCaV7TiirKEpQWbzt0YsPYB06AGQHJQ9Uf0x84ALEoq7SLzZuzDe0cMO5kSAKxZZaeKA1MvrbJNjEbdSz1TtyA',
    P010: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDdqsjOeyO8tZp1TC4zuAWmMTYalvKGefcv4XGmll0Cgsl9e28aEipqUd6PDPY2Q8JR0xYrNVBCjpPIyB5ClMediFQ0CMxI7EYPbwK3XsxtBC4BrNhIKHt_QHA4wcEFc2zS1YnAEPfdWkNLXjaYwDHxM4t-7J38fzX58hVzu0nw_512j8yb0xVEXhQIgQKeHa-reoKUe0h8itUhC_pUohu2uqsKmuSIWFr3EDmigqZ8xWw6zlWxLwqakkwlSf1df7YF-hp37Z3RjDAZ',
    P013: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwCUa7218wumDZFj5Y4AoAQFdBpnREC43RG68hq4wU_LNqWWDABjhpABLTa6ILY_lktK4VrQf8XJFRveZDk93sL4SjKFZKViSOwbr0S31n_89Yorrqn5DkIyEwl-pQy7S7uZ1qjrQqVLh4kZFCLmNyG9Pc-7IunF-zuny2WEdhOU8pvCUcBM7p4THjUZiwPcyb8QBfZO1eLJM3SuvCkdTpmVkiPz_xvDkAuICrXk7YfByUOQ85L369IL6uvFcpVC9Srd0wrwITEYuE',
    P014: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDiMv8FQOQ_OcpoTcbSCIrOP4WbEk7gsBT0qRt5WqBnIKZXsKPOnjXABCqeyzssZLfKJ5XcvcK85fr6zS_J9SQdf0LZOfsLvfzaIe7CFncNk13qgpjWzTZsy3BvqaQ3r0o6A0SMejn5-OrSZWqrfVgUKGb_8NEFta4JGI-5u5P1qtxIKkesufjGGKZx46a_T9xa1FmnESbsa9NNOgF48ezhVRUjY6zMguCW4qO70_q2zhNXcgtKiHnZI1hKRVnAAu_MGp6u8ZUhGJ1P'
  };
  return images[id] || 'https://lh3.googleusercontent.com/aida-public/AB6AXuA231HmgwrInRuI1yJwNjuxs72hWrUUiyW1J3ur5b7sOfJJqWfa6_vvwZ8TXoDmZsh2LXA-G19lx75t_oo0tjhC7-TuGNYfbw5KfEUPmWAtHoeXjqH8endMfGTbXtH0ZXDPRCXBZNsez3h5oSaoJdI3hhRvJdheo3w8GyQPAzq7VjefUElntc-SOcHCaV7TiirKEpQWbzt0YsPYB06AGQHJQ9Uf0x84ALEoq7SLzZuzDe0cMO5kSAKxZZaeKA1MvrbJNjEbdSz1TtyA';
}

async function performSearch() {
  const query = symptomSearch.value?.trim();
  if (!query) return;

  isLoading.value = true;
  try {
    const response = await $fetch<{
      success: boolean;
      source: string;
      title: string;
      description: string;
      icon: string;
      advice: { icon: string; text: string; iconColorClass: string }[];
      products: any[];
    }>('/api/analyze', {
      method: 'POST',
      body: { symptom: query }
    });

    if (response && response.success) {
      symptomResult.value = {
        code: response.source === 'gemini-ai' ? 'AI-Diag' : 'FAQ-Diag',
        title: response.title,
        description: response.description,
        icon: response.icon
      };

      adviceItems.value = response.advice;

      productCards.value = response.products.map((p: any) => {
        const inStock = p.stock > 0;
        return {
          id: p.id,
          productCode: p.id,
          title: `${p.name} - ${p.description || ''}`,
          price: `฿${p.price.toFixed(2)}`,
          rawPrice: p.price,
          name: p.name,
          imageSrc: getProductImage(p.id),
          imageAlt: p.name,
          badgeText: inStock ? 'มีสินค้าในสต็อก' : 'สินค้าหมด',
          badgeClass: inStock 
            ? 'inline-block bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-sm py-[4px] rounded-full' 
            : 'inline-block bg-surface-container text-on-surface-variant font-label-sm text-label-sm px-sm py-[4px] rounded-full border border-outline-variant/50',
          badgeWrapperClass: 'absolute top-sm left-sm z-10',
          buttonLabel: inStock ? 'เพิ่มลงตะกร้า' : 'แจ้งเตือนเมื่อมีสินค้า',
          buttonClasses: inStock 
            ? 'w-full h-[44px] bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md rounded-lg flex items-center justify-center gap-xs transition-colors' 
            : 'w-full h-[44px] bg-surface-variant text-on-surface-variant font-label-md text-label-md rounded-lg flex items-center justify-center gap-xs cursor-not-allowed',
          disabled: !inStock
        };
      });
    }
  } catch (err) {
    console.error('Error performing symptom search:', err);
  } finally {
    isLoading.value = false;
  }
}

function clearSearch() {
  symptomSearch.value = '';
}

function loadCart() {
  try {
    const rawCart = localStorage.getItem('pharmahub_cart');
    if (rawCart) {
      cartItems.value = JSON.parse(rawCart);
    } else {
      cartItems.value = [];
    }
  } catch (e) {
    console.error('Error loading cart:', e);
  }
}

function saveCart() {
  try {
    localStorage.setItem('pharmahub_cart', JSON.stringify(cartItems.value));
  } catch (e) {
    console.error('Error saving cart:', e);
  }
}

function addToCart(product: ProductCard) {
  if (product.disabled) return;
  const existing = cartItems.value.find(item => item.id === product.id);
  if (existing) {
    existing.qty++;
  } else {
    cartItems.value.push({
      id: product.id,
      name: product.name,
      price: product.rawPrice,
      qty: 1,
      imageSrc: product.imageSrc
    });
  }
  saveCart();
  isCartOpen.value = true;
}

function updateQty(id: string, delta: number) {
  const item = cartItems.value.find(item => item.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
    }
  }
}

function removeFromCart(id: string) {
  cartItems.value = cartItems.value.filter(item => item.id !== id);
  saveCart();
}

function clearCart() {
  cartItems.value = [];
  saveCart();
}

async function checkout() {
  if (cartItems.value.length === 0) return;
  isCheckoutLoading.value = true;
  checkoutMessage.value = '';
  try {
    const session = useCookie('pharmahub_session');
    const response = await $fetch<{
      success: boolean;
      orderId?: string;
      total?: number;
      message?: string;
    }>('/api/checkout', {
      method: 'POST',
      body: {
        customerId: session.value || 'C001',
        paymentMethod: 'promptpay',
        items: cartItems.value.map(item => ({
          productId: item.id,
          qty: item.qty
        }))
      }
    });

    if (response && response.success && response.orderId) {
      clearCart();
      isCartOpen.value = false;
      navigateTo(`/order-confirmation?ref=${response.orderId}`);
    } else {
      checkoutMessage.value = response.message || 'เกิดข้อผิดพลาดในการสั่งซื้อสินค้า';
    }
  } catch (e) {
    console.error('Error checking out:', e);
    checkoutMessage.value = 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์';
  } finally {
    isCheckoutLoading.value = false;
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
  const searchParam = route.query.search as string;
  if (searchParam) {
    symptomSearch.value = searchParam;
  }
  performSearch();
  loadCart();
});
</script>

<template>
  <div class="bg-background text-on-background min-h-screen font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container">
    <nav class="sticky top-0 z-50 w-full flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 bg-surface border-b border-outline-variant shadow-none">
      <div class="flex items-center gap-md">
        <NuxtLink to="/customer-home" class="text-headline-md font-headline-md text-primary tracking-tight font-bold">PharmaHub 360</NuxtLink>
      </div>
      <div class="hidden md:flex items-center gap-lg">
        <NuxtLink to="/customer-home" class="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md">หน้าหลัก</NuxtLink>
        <NuxtLink to="/order-history" class="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md">ประวัติการสั่งซื้อ</NuxtLink>
      </div>
      <div class="flex items-center gap-sm">
        <button @click="isCartOpen = true" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors text-on-surface relative">
          <span class="material-symbols-outlined">shopping_cart</span>
          <span v-if="cartCount > 0" class="absolute top-1 right-1 bg-error text-on-error text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{{ cartCount }}</span>
        </button>
        <button @click="handleLogout" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors text-on-surface border border-outline-variant" title="ออกจากระบบ">
          <span class="material-symbols-outlined text-[20px]">logout</span>
        </button>
      </div>
    </nav>

    <main class="max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop pt-lg pb-xl">
      <section class="max-w-3xl mx-auto mb-xl">
        <label class="font-label-sm text-label-sm text-on-surface-variant mb-base block" for="symptom-search">ค้นหาอาการหรือตัวยา</label>
        <div class="relative group">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-primary cursor-pointer select-none hover:scale-105 transition-transform" @click="performSearch">search</span>
          <input
            id="symptom-search"
            type="text"
            class="w-full h-[52px] pl-[48px] pr-sm bg-surface-container-lowest border-2 border-primary rounded-lg font-body-lg text-body-lg text-on-surface shadow-[0px_4px_12px_rgba(30,58,138,0.05)] focus:outline-none focus:ring-4 focus:ring-primary-container/20 transition-all"
            v-model="symptomSearch"
            @keyup.enter="performSearch"
          />
          <button class="absolute right-sm top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-variant text-on-surface-variant transition-colors" @click="clearSearch">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </section>

      <section class="mb-xl relative">
        <div v-if="isLoading" class="absolute inset-0 bg-surface/70 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-xl">
          <span class="animate-spin material-symbols-outlined text-[36px] text-primary">progress_activity</span>
        </div>
        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row relative">
          <div class="absolute left-0 top-0 bottom-0 w-1 bg-error"></div>
          <div class="p-md md:p-lg flex-1">
            <div class="flex items-start gap-md mb-md">
              <div class="w-14 h-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[32px]">{{ symptomResult.icon }}</span>
              </div>
              <div>
                <span class="inline-block px-xs py-[2px] bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm rounded mb-xs border border-outline-variant/30">รหัสอาการ: {{ symptomResult.code }}</span>
                <h1 class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-base tracking-tight">{{ symptomResult.title }}</h1>
                <p class="font-body-md text-body-md text-on-surface-variant max-w-2xl">{{ symptomResult.description }}</p>
              </div>
            </div>
          </div>
          <div class="bg-surface-container-low p-md md:p-lg border-t md:border-t-0 md:border-l border-outline-variant/50 md:w-1/3 flex flex-col justify-center">
            <h3 class="font-label-md text-label-md text-primary mb-sm flex items-center gap-xs">
              <span class="material-symbols-outlined text-[20px] text-secondary">medical_information</span>
              คำแนะนำเบื้องต้น
            </h3>
            <ul class="font-body-sm text-body-sm text-on-surface space-y-2 list-none">
              <li v-for="advice in adviceItems" :key="advice.text" class="flex items-start gap-xs">
                <span :class="['material-symbols-outlined text-[16px] mt-[2px]', advice.iconColorClass]">{{ advice.icon }}</span>
                <span>{{ advice.text }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div class="flex items-center justify-between mb-md">
          <h2 class="font-headline-md text-headline-md text-on-surface">ผลิตภัณฑ์ที่เกี่ยวข้อง</h2>
          <NuxtLink class="font-label-md text-label-md text-primary hover:text-primary-container transition-colors flex items-center gap-1" to="/symptom-checker">
            ดูทั้งหมด <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </NuxtLink>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <article
            v-for="product in productCards"
            :key="product.id"
            class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden group hover:shadow-[0px_4px_12px_rgba(30,58,138,0.05)] transition-all duration-300 flex flex-col"
          >
            <div class="relative aspect-square bg-surface-bright p-sm flex items-center justify-center border-b border-outline-variant/30">
              <div :class="product.badgeWrapperClass">
                <span :class="product.badgeClass">{{ product.badgeText }}</span>
              </div>
              <img
                :alt="product.imageAlt"
                class="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                :src="product.imageSrc"
              />
            </div>
            <div class="p-md flex flex-col flex-1 justify-between gap-md">
              <div>
                <p class="font-label-sm text-label-sm text-on-surface-variant mb-xs">รหัสสินค้า: {{ product.productCode }}</p>
                <h3 class="font-label-md text-label-md text-on-surface line-clamp-2 leading-tight">{{ product.title }}</h3>
              </div>
              <div class="mt-auto">
                <p class="font-headline-md text-headline-md text-primary mb-sm">{{ product.price }}</p>
                <button
                  :class="product.buttonClasses"
                  :disabled="product.disabled"
                  @click="addToCart(product)"
                >
                  <span class="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  {{ product.buttonLabel }}
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>

    <!-- Shopping Cart Drawer -->
    <div v-if="isCartOpen" class="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div class="absolute inset-0 overflow-hidden">
        <!-- Background backdrop -->
        <div class="absolute inset-0 bg-on-background/30 backdrop-blur-[2px] transition-opacity" @click="isCartOpen = false"></div>

        <div class="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div class="pointer-events-auto w-screen max-w-md transform transition-all duration-300">
            <div class="flex h-full flex-col bg-surface shadow-xl border-l border-outline-variant">
              <!-- Header -->
              <div class="flex items-center justify-between px-md py-lg border-b border-outline-variant">
                <h2 class="text-headline-sm font-headline-sm text-primary flex items-center gap-xs">
                  <span class="material-symbols-outlined text-[28px]">shopping_cart</span>
                  ตะกร้าสินค้า
                </h2>
                <button @click="isCartOpen = false" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors text-on-surface">
                  <span class="material-symbols-outlined">close</span>
                </button>
              </div>

              <!-- Cart Items List -->
              <div class="flex-1 overflow-y-auto p-md space-y-sm">
                <div v-if="cartItems.length === 0" class="h-full flex flex-col items-center justify-center text-on-surface-variant gap-sm">
                  <span class="material-symbols-outlined text-[64px] text-outline">shopping_cart_off</span>
                  <p class="font-body-lg">ไม่มีสินค้าในตะกร้า</p>
                </div>
                <div v-else v-for="item in cartItems" :key="item.id" class="flex gap-sm p-sm bg-surface-container-low border border-outline-variant rounded-xl items-center">
                  <img :src="item.imageSrc" :alt="item.name" class="w-16 h-16 object-contain rounded bg-white p-[2px] border border-outline-variant/30 shrink-0" />
                  <div class="flex-1 min-w-0">
                    <h4 class="font-label-md text-label-md text-on-surface truncate">{{ item.name }}</h4>
                    <p class="font-body-sm text-body-sm text-primary font-bold mt-[2px]">฿{{ item.price.toFixed(2) }}</p>
                    <div class="flex items-center gap-xs mt-xs">
                      <button @click="updateQty(item.id, -1)" class="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-colors">
                        <span class="material-symbols-outlined text-[16px]">remove</span>
                      </button>
                      <span class="font-label-md text-label-md w-6 text-center">{{ item.qty }}</span>
                      <button @click="updateQty(item.id, 1)" class="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-colors">
                        <span class="material-symbols-outlined text-[16px]">add</span>
                      </button>
                    </div>
                  </div>
                  <button @click="removeFromCart(item.id)" class="text-error hover:bg-error-container/20 p-xs rounded-full transition-colors">
                    <span class="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </div>

              <!-- Footer Summary & Checkout -->
              <div v-if="cartItems.length > 0" class="border-t border-outline-variant bg-surface-container-lowest p-md flex flex-col gap-sm">
                <div class="flex justify-between font-label-md text-label-md text-on-surface">
                  <span>จำนวนสินค้าทั้งหมด</span>
                  <span>{{ cartCount }} ชิ้น</span>
                </div>
                <div class="flex justify-between font-headline-sm text-headline-sm text-primary font-bold">
                  <span>ยอดเงินรวม</span>
                  <span>฿{{ cartSubtotal.toFixed(2) }}</span>
                </div>
                <p class="text-body-xs text-on-surface-variant">
                  * ค่าบริการจัดส่ง ฿50.00 (ฟรีเมื่อสั่งซื้อครบ ฿500.00)
                </p>
                <button 
                  @click="checkout" 
                  :disabled="isCheckoutLoading" 
                  class="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-sm rounded-lg flex items-center justify-center gap-xs min-h-[48px] mt-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span v-if="isCheckoutLoading" class="animate-spin material-symbols-outlined text-[20px]">progress_activity</span>
                  <span v-else class="material-symbols-outlined text-[20px]">shopping_bag</span>
                  {{ isCheckoutLoading ? 'กำลังดำเนินการ...' : 'ชำระเงิน / สั่งซื้อสินค้า' }}
                </button>
                <p v-if="checkoutMessage" class="text-error font-body-sm text-center mt-xs">{{ checkoutMessage }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
