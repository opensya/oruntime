<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";
import { findPageHeadline } from "@nuxt/content/utils";
import { withoutTrailingSlash } from "ufo";

definePageMeta({
  layout: "docs",
});

const route = useRoute();
const { toc } = useAppConfig();
const navigation = inject<Ref<ContentNavigationItem[]>>("navigation");
const routePath = computed(() => withoutTrailingSlash(route.path));

const { data: page } = await useAsyncData(routePath.value, () =>
  queryCollection("docs").path(routePath.value).first(),
);
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

const { data: surround } = await useAsyncData(
  `${routePath.value}-surround`,
  () => {
    return queryCollectionItemSurroundings("docs", routePath.value, {
      fields: ["description"],
    });
  },
);

const title = page.value.seo?.title || page.value.title;
const description = page.value.seo?.description || page.value.description;

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
});

const headline = computed(() =>
  findPageHeadline(navigation?.value, page.value?.path),
);

defineOgImage("Docs.takumi", { title, description, headline: headline.value });

// const links = computed(() => {
//   const links = [];
//   if (toc?.bottom?.edit) {
//     links.push({
//       icon: "i-lucide-external-link",
//       label: "Edit this page",
//       to: `${toc.bottom.edit}/${page?.value?.stem}.${page?.value?.extension}`,
//       target: "_blank",
//     });
//   }

//   return [...links, ...(toc?.bottom?.links || [])].filter(Boolean);
// });
</script>

<template>
  <UPage
    v-if="page"
    :ui="{
      center: 'lg:max-w-3xl mx-auto lg:mt-20',
      right: 'lg:mt-16',
    }"
  >
    <UPageHeader
      :title="page.title"
      :description="page.description"
      :headline="headline"
      class="border-b-0 [&>role=tabpanel]:bg-green-500!"
    >
      <template #links>
        <UButton
          v-for="(link, index) in page.links"
          :key="index"
          v-bind="link"
        />

        <PageHeaderLinks />
      </template>
    </UPageHeader>

    <UPageBody>
      <ContentRenderer v-if="page" :value="page" />

      <div
        v-if="surround"
        class="rounded-lg bg-muted p-1 border border-default flex items-center h-20 gap-1"
      >
        <UButton
          v-if="surround?.at(0)"
          class="h-full"
          variant="ghost"
          color="neutral"
          icon="i-lucide-chevron-left"
          :to="surround?.at(0)?.path"
        >
          Previous
        </UButton>
        <UButton
          v-if="surround?.at(1)"
          class="h-full justify-end bg-white text-neutral-900 ring-1 ring-neutral-950/10 hover:bg-neutral-50 dark:bg-neutral-950 dark:text-neutral-100 dark:ring-white/10 dark:hover:bg-neutral-900"
          color="neutral"
          variant="ghost"
          trailing-icon="i-lucide-chevron-right"
          block
          :ui="{ trailingIcon: 'ms-[unset]' }"
          :to="surround?.at(1)?.path"
        >
          <div class="text-right mr-5 max-w-md">
            <p class="font-bold">
              {{ surround?.at(1)?.title }}
            </p>
            <p v-if="surround.at(1)?.description" class="line-clamp-1">
              {{ surround.at(1)?.description }}
            </p>
          </div>

          Next
        </UButton>
      </div>

      <!-- <UContentSurround :surround="surround" /> -->
    </UPageBody>

    <template #right>
      <UContentToc
        v-if="page?.body?.toc?.links?.length"
        :title="toc?.title"
        :links="page.body?.toc?.links"
      >
        <template v-if="toc?.bottom" #bottom>
          <div
            class="hidden lg:block space-y-6"
            :class="{ 'mt-6!': page.body?.toc?.links?.length }"
          >
            <!-- <USeparator v-if="page.body?.toc?.links?.length" type="dashed" /> -->

            <!-- <UPageLinks :title="toc.bottom.title" :links="links" /> -->
          </div>
        </template>
      </UContentToc>
    </template>
  </UPage>
</template>
