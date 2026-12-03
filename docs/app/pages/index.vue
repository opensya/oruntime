<script setup lang="ts">
const { data: page } = await useAsyncData("index", () =>
  queryCollection("landing").path("/").first(),
);
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

const title = page.value.seo?.title || page.value.title;
const description = page.value.seo?.description || page.value.description;

useSeoMeta({
  titleTemplate: "",
  title,
  ogTitle: title,
  description,
  ogDescription: description,
});

definePageMeta({
  layout: "docs",
});
</script>

<template>
  <UPage v-if="page" :ui="{ center: 'max-w-3xl mx-auto' }">
    <UPageBody>
      <ContentRenderer v-if="page" :value="page" class="lg:mt-25" />
    </UPageBody>

    <!-- <ContentRenderer
    v-if="page"
    :value="page"
    :prose="false"
    :components="{ a: 'prose-a' }"
  /> -->

    <template #right />
  </UPage>
</template>
