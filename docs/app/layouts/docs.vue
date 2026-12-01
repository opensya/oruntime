<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";

const navigation = inject<Ref<ContentNavigationItem[]>>("navigation");

const n2 = computed(() => {
  if (!navigation) return [];

  const items = [];

  for (const item of navigation.value) {
    if (item.children) {
      item.children = item.children.map((child) => ({
        ...child,
        icon: "i-lucide-minus",
        isChild: true,
      }));
    }

    items.push(item);
  }

  return items;
});
</script>

<template>
  <UContainer class="max-w-full">
    <UPage>
      <template #left>
        <UPageAside
          class="pb-0 lg:ms-0 lg:ps-0"
          :ui="{
            container: 'min-h-full flex flex-col',
          }"
        >
          <UContentNavigation
            ighlight
            highlight-color="neutral"
            color="neutral"
            class="content-navigation"
            variant="link"
            :collapsible="false"
            :navigation="n2"
            :ui="{
              linkLeadingIcon: 'size-4',
              listWithChildren: 'ms-0 border-s-0',
            }"
          />

          <template #bottom>
            <div class="mt-auto sticky bottom-0 z-15 bg-default py-5">
              <span class="text-muted">by</span>
              <a href="https://opensya.com" target="_blank"> Opensya </a>
            </div>
          </template>
        </UPageAside>
      </template>

      <slot />
    </UPage>
  </UContainer>
</template>
