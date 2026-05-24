
<template>
  <div class="min-h-screen bg-background text-on-background flex items-center justify-center px-margin-mobile md:px-margin-desktop">
    <div class="max-w-xl w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-lg shadow-sm text-center">
      <h1 class="font-headline-lg text-headline-lg text-primary mb-md">PharmaHub 360</h1>
      <p class="font-body-md text-body-md text-on-surface-variant mb-lg">
        ยินดีต้อนรับสู่ตัวอย่างหน้าอาการและผลิตภัณฑ์ที่เกี่ยวข้อง
      </p>
      <NuxtLink
        to="/symptom-checker"
        class="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors"
      >
        ดูหน้า Symptom Checker
      </NuxtLink>
    </div>
  </div>
</template>
