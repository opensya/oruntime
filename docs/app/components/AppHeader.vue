<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";

const navigation = inject<Ref<ContentNavigationItem[]>>("navigation");

const { header } = useAppConfig();
</script>

<template>
  <UHeader
    class="border-b- backdrop-blur-none bg-default"
    :ui="{ center: 'flex-1', container: 'max-w-full' }"
    :to="header?.to || '/'"
  >
    <template #left>
      <div class="flex items-center gap-3">
        <a href="https://opensya.com?utm_source=oruntime" target="_blank">
          <svg
            version="1.0"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 336.000000 500.000000"
            preserveAspectRatio="xMidYMid meet"
            class="h-6 fill-current hover:fill-primary"
          >
            <g
              transform="translate(0.000000,500.000000) scale(0.100000,-0.100000)"
              stroke="none"
            >
              <path
                d="M1011 4462 c-853 -1771 -943 -1965 -965 -2059 -68 -300 66 -628 323
-788 37 -23 500 -245 699 -335 l62 -29 59 122 c32 67 164 343 293 612 485
1011 1008 2111 1008 2120 0 2 -120 86 -267 186 -148 100 -424 290 -615 421
-190 131 -350 238 -355 238 -4 0 -114 -219 -242 -488z"
              />
              <path
                d="M2189 3031 c-40 -75 -389 -767 -776 -1538 l-705 -1403 32 0 c28 0
824 102 1535 196 110 14 205 31 212 38 13 12 641 1260 746 1481 81 171 103
265 94 400 -8 120 -28 191 -83 303 -54 111 -142 210 -242 274 -37 23 -219 119
-405 213 l-337 172 -71 -136z"
              />
            </g>
          </svg>
        </a>

        <div class="bg-accented w-0.5 h-6" />

        <NuxtLink
          :to="header?.to || '/'"
          class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
        >
          <AppLogo class="w-auto h-6 shrink-0" />
        </NuxtLink>
      </div>
    </template>

    <!-- <template
      v-if="header?.logo?.dark || header?.logo?.light || header?.title"
      #title
    >
      <UColorModeImage
        v-if="header?.logo?.dark || header?.logo?.light"
        :light="header?.logo?.light!"
        :dark="header?.logo?.dark!"
        :alt="header?.logo?.alt"
        class="h-6 w-auto shrink-0"
      />

      <span v-else-if="header?.title">
        {{ header.title }}
      </span>
    </template>

    <template v-else #left>
      <NuxtLink
        :to="header?.to || '/'"
        class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
      >
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>

      <TemplateMenu />
    </template> -->

    <template #right>
      <UContentSearchButton v-if="header?.search" />

      <UColorModeButton v-if="header?.colorMode" />

      <template v-if="header?.links">
        <UButton
          v-for="(link, index) of header.links"
          :key="index"
          v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
        />
      </template>
    </template>

    <template #body>
      <UContentNavigation
        highlight
        :collapsible="false"
        class="content-navigation"
        :navigation="navigation"
      />
    </template>
  </UHeader>
</template>
