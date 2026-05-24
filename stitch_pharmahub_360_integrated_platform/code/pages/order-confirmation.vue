<template>
  <div class="bg-background min-h-screen flex items-center justify-center p-4 md:p-6 overflow-hidden relative antialiased text-on-background">
    <!-- Atmospheric Background Elements -->
    <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-24 -left-24 w-96 h-96 bg-primary-container rounded-full mix-blend-multiply filter blur-[128px] opacity-40"></div>
      <div class="absolute top-1/2 -right-32 w-80 h-80 bg-secondary-container rounded-full mix-blend-multiply filter blur-[100px] opacity-30 transform -translate-y-1/2"></div>
    </div>

    <!-- Main Success Card -->
    <main class="relative z-10 w-full max-w-[480px] bg-surface-container-lowest rounded-[24px] shadow-[0_12px_32px_rgba(0,0,0,0.08)] border border-outline-variant/30 p-8 md:p-10 flex flex-col items-center text-center animate-[fadeIn_0.5s_ease-out]">
      <!-- Success Icon -->
      <div class="w-20 h-20 rounded-full bg-secondary-container flex items-center justify-center mb-6 shadow-[0_4px_24px_rgba(108,248,187,0.4)]">
        <span class="material-symbols-outlined text-[40px] text-on-secondary-container" style="font-variation-settings: 'FILL' 1;">check_circle</span>
      </div>

      <h1 class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-3">
        {{ orderData.title }}
      </h1>
      <p class="font-body-md text-body-md text-on-surface-variant mb-8 max-w-sm">
        {{ orderData.description }}
      </p>

      <!-- Order Details -->
      <div class="w-full bg-surface border border-outline-variant/50 rounded-xl p-5 mb-8 text-left relative overflow-hidden group hover:border-outline transition-colors duration-300">
        <div class="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-xl"></div>
        <div class="pl-2">
          <span class="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-1">Order Reference</span>
          <span class="font-code-md text-code-md text-on-surface font-bold text-[18px] block mb-4 tracking-tight">
            {{ orderData.orderReference }}
          </span>
          <div class="h-[1px] w-full bg-outline-variant/40 mb-4"></div>
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-secondary mt-0.5" style="font-variation-settings: 'FILL' 1;">local_shipping</span>
            <div>
              <span class="font-label-md text-label-md text-on-surface block mb-0.5">Estimated Delivery</span>
              <span class="font-body-sm text-body-sm text-on-surface-variant">{{ orderData.estimatedDelivery }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="w-full flex flex-col gap-3">
        <button @click="viewStatus" class="w-full min-h-[44px] py-3.5 px-6 bg-primary text-on-primary font-label-md text-label-md rounded-xl hover:bg-on-primary-fixed-variant shadow-sm transition-all duration-200 flex items-center justify-center gap-2 group active:scale-[0.98]">
          <span>View Order Status</span>
          <span class="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
        </button>
        <button @click="goHome" class="w-full min-h-[44px] py-3.5 px-6 border-[1.5px] border-secondary text-secondary font-label-md text-label-md rounded-xl hover:bg-surface-container-low hover:text-on-secondary-fixed active:bg-surface-container transition-all duration-200 active:scale-[0.98]">
          Return to Home
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

definePageMeta({
  title: 'Order Confirmation - PharmaHub 360',
})

interface OrderData {
  title: string
  description: string
  orderReference: string
  estimatedDelivery: string
}

const route = useRoute()
const orderData = ref<OrderData>({
  title: 'Order Confirmed',
  description: 'Thank you for choosing PharmaHub 360. Your order has been successfully placed and is now being processed.',
  orderReference: '',
  estimatedDelivery: 'Tomorrow, 10:00 AM - 12:00 PM',
})

function viewStatus() {
  navigateTo('/order-history')
}

function goHome() {
  navigateTo('/customer-home')
}

onMounted(() => {
  const reference = route.query.ref as string
  if (reference) {
    orderData.value.orderReference = reference
  } else {
    orderData.value.orderReference = 'N/A'
  }
})
</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
