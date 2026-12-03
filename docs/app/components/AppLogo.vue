<template>
  <div class="flex items-center gap-1 group">
    <UIcon name="i-lucide-asterisk" class="size-7 group-hover:text-primary" />
    <div v-if="$route.name === 'index'">
      <span>oruntime</span>
    </div>
    <div v-else class="group-hover:block hidden">
      <span>oruntime</span>
    </div>
  </div>
</template>
