<template>
  <router-view #="{ Component, route }">
    <keep-alive ref="keepAliveRef">
      <component :is="Component" :key="route.path" />
    </keep-alive>
  </router-view>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import {
    projectStorageKey,
    readStoredProject,
  } from '@/visual-editor/persistence/project-storage';

  const keepAliveRef = ref();
  const route = useRoute();
  const jsonData = readStoredProject(localStorage.getItem(projectStorageKey));
  const notNeedcachePages = Object.keys(jsonData?.pages || {}).filter(
    (key) => !jsonData?.pages?.[key]?.config?.keepAlive,
  );

  watch(
    () => route.path,
    (path) => {
      if (!notNeedcachePages.includes(path)) return;
      const routeCaches = keepAliveRef.value?.$?.__v_cache;
      routeCaches?.delete(path);
    },
  );
</script>

<style>
  body::-webkit-scrollbar {
    width: 0;
  }
</style>
