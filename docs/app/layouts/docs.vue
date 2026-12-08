<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";
import cloneDeep from "lodash/cloneDeep";

const _navigation = inject<Ref<ContentNavigationItem[]>>("navigation");

const navigation = computed(() => {
  if (!_navigation) return [];

  const items = [];

  for (const _item of _navigation.value) {
    const item = cloneDeep(_item);

    if (item.children) {
      item.children = item.children.map((child) => ({
        ...cloneDeep(child),
        icon: "i-lucide-dot",
      }));
    }

    items.push(item);
  }

  return items;
});
</script>

<template>
  <UContainer class="max-w-full">
    <UPage :ui="{ left: 'max-w-60 border-default' }">
      <template #left>
        <UPageAside
          class="pb-0 lg:ms-0 lg:ps-0"
          :ui="{
            container: 'min-h-full flex flex-col pt-16',
          }"
        >
          <UContentNavigation
            ighlight
            highlight-color="neutral"
            color="neutral"
            class="content-navigation"
            variant="link"
            :collapsible="false"
            :navigation
            :ui="{
              linkLeadingIcon: 'size-4',
              listWithChildren: '-ms-1.5 border-s-0',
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
