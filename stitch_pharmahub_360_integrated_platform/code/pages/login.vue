<template>
  <div class="bg-background min-h-screen flex items-center justify-center p-4 md:p-6 overflow-hidden relative antialiased text-on-background">
    <!-- Atmospheric Background Elements -->
    <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-24 -left-24 w-96 h-96 bg-primary-container rounded-full mix-blend-multiply filter blur-[128px] opacity-40"></div>
      <div class="absolute top-1/2 -right-32 w-80 h-80 bg-secondary-container rounded-full mix-blend-multiply filter blur-[100px] opacity-30 transform -translate-y-1/2"></div>
    </div>

    <!-- Login Container -->
    <main class="relative z-10 w-full max-w-[480px] bg-surface-container-lowest rounded-[24px] shadow-[0_12px_32px_rgba(0,0,0,0.06)] border border-outline-variant/30 p-8 md:p-10 flex flex-col gap-lg animate-[fadeIn_0.5s_ease-out]">
      <!-- Header -->
      <header class="text-center flex flex-col gap-xs">
        <h1 class="font-display-lg text-display-lg text-primary tracking-tight font-bold">PharmaHub 360</h1>
        <p class="font-body-md text-body-md text-on-surface-variant">ลงชื่อเข้าสู่ระบบดูแลสุขภาพของคุณ</p>
      </header>

      <!-- Error Message -->
      <div v-if="errorMessage" class="bg-error-container text-on-error-container text-body-sm font-label-md px-md py-sm rounded-xl border border-error/20 flex items-start gap-xs">
        <span class="material-symbols-outlined text-[20px] shrink-0">error</span>
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleLogin" class="flex flex-col gap-md">
        <!-- Username input -->
        <div class="flex flex-col gap-xs">
          <label class="font-label-sm text-label-sm text-on-surface-variant pl-xs" for="username">ชื่อผู้ใช้งาน</label>
          <div class="relative group">
            <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">person</span>
            <input 
              id="username"
              type="text"
              required
              placeholder="e.g. admin or c001"
              v-model="username"
              class="w-full h-[48px] pl-[40px] pr-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        </div>

        <!-- Password input -->
        <div class="flex flex-col gap-xs">
          <label class="font-label-sm text-label-sm text-on-surface-variant pl-xs" for="password">รหัสผ่าน</label>
          <div class="relative group">
            <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">lock</span>
            <input 
              id="password"
              type="password"
              required
              placeholder="รหัสผ่านของคุณ"
              v-model="password"
              class="w-full h-[48px] pl-[40px] pr-sm bg-surface-container-low border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        </div>

        <!-- Submit Button -->
        <button 
          type="submit"
          :disabled="isLoading"
          class="w-full h-[48px] bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md rounded-xl flex items-center justify-center gap-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-sm active:scale-[0.98]"
        >
          <span v-if="isLoading" class="animate-spin material-symbols-outlined text-[20px]">progress_activity</span>
          <span v-else class="material-symbols-outlined text-[20px]">login</span>
          {{ isLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}
        </button>
      </form>

      <!-- Testing Credentials list (Premium feature helper) -->
      <section class="border-t border-outline-variant/40 pt-md mt-sm flex flex-col gap-sm">
        <h3 class="font-label-sm text-label-sm text-primary font-bold flex items-center gap-xs">
          <span class="material-symbols-outlined text-[16px] text-secondary">info</span>
          บัญชีทดสอบระบบ (คลิกเพื่อเลือกเข้าสู่ระบบ)
        </h3>
        <div class="flex flex-col gap-xs max-h-[140px] overflow-y-auto pr-xs custom-scrollbar">
          <button 
            v-for="user in testUsers" 
            :key="user.id"
            @click="selectTestUser(user.username)"
            type="button"
            class="flex items-center justify-between p-xs rounded-lg border border-outline-variant/40 hover:border-primary hover:bg-surface-container transition-all text-left text-body-xs text-on-surface-variant font-label-sm"
          >
            <span class="font-medium text-on-surface">{{ user.alias }}</span>
            <span class="font-code-md text-code-md bg-surface-container-high px-xs py-[2px] rounded text-[11px] text-primary">User: {{ user.username }} (Pass: password123)</span>
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  title: 'เข้าสู่ระบบ - PharmaHub 360'
})

const username = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

const testUsers = [
  { id: 'admin', username: 'admin', alias: 'ผู้ดูแลระบบ (Admin)' },
  { id: 'C001', username: 'c001', alias: 'ลูกค้า #001 (มีแพ้ฝุ่น / ไมเกรน)' },
  { id: 'C002', username: 'c002', alias: 'ลูกค้า #002 (คอเลสเตอรอลสูง)' },
  { id: 'C003', username: 'c003', alias: 'ลูกค้า #003 (ปกติ)' },
  { id: 'C004', username: 'c004', alias: 'ลูกค้า #004 (ปวดข้อ / กระดูกพรุน)' },
  { id: 'C005', username: 'c005', alias: 'ลูกค้า #005 (แพ้อากาศ)' }
]

function selectTestUser(testUsername: string) {
  username.value = testUsername
  password.value = 'password123'
  errorMessage.value = ''
}

async function handleLogin() {
  if (isLoading.value) return
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await $fetch<{
      success: boolean
      message?: string
      customer?: any
    }>('/api/auth/login', {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value
      }
    })

    if (response && response.success) {
      if (response.customer?.role === 'admin') {
        navigateTo('/admin-dashboard')
      } else {
        navigateTo('/customer-home')
      }
    } else {
      errorMessage.value = response.message || 'เกิดข้อผิดพลาด ไม่สามารถเข้าสู่ระบบได้'
    }
  } catch (e) {
    console.error('Error logging in:', e)
    errorMessage.value = 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์'
  } finally {
    isLoading.value = false
  }
}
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

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--md-sys-color-outline-variant, #ccc);
  border-radius: 4px;
}
</style>
