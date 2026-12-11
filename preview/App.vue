<template>
  <div class="preview-shell" :class="{ embedded }">
    <header v-if="!embedded" class="preview-bar">
      <strong>预览</strong>
      <label class="page-switch">
        页面
        <select :value="route.path" @change="onSwitch">
          <option v-for="item in pageList" :key="item.path" :value="item.path">
            {{ item.title }}（{{ item.path }}）
          </option>
        </select>
      </label>
      <a class="back" :href="editorHref">返回编辑</a>
    </header>
    <div :class="embedded ? 'embed-page' : 'phone'">
      <router-view #="{ Component, route: viewRoute }">
        <keep-alive ref="keepAliveRef">
          <component :is="Component" :key="viewRoute.path" />
        </keep-alive>
      </router-view>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import {
    projectStorageKey,
    readStoredProject,
  } from '@/visual-editor/persistence/project-storage';
  import { normalizePagePath } from '@/visual-editor/runtime/pages';
  import { BASE_URL } from '@/visual-editor/utils';

  const embedded = new URLSearchParams(location.search).get('embed') === '1';
  const keepAliveRef = ref();
  const route = useRoute();
  const router = useRouter();
  const jsonData = readStoredProject(localStorage.getItem(projectStorageKey));
  const notNeedcachePages = Object.keys(jsonData?.pages || {}).filter(
    (key) => !jsonData?.pages?.[key]?.config?.keepAlive,
  );

  const pageList = computed(() =>
    Object.keys(jsonData?.pages || {}).map((path) => ({
      path,
      title: jsonData?.pages?.[path]?.title || path,
    })),
  );

  const editorHref = computed(
    () => `${location.origin}${BASE_URL}#${normalizePagePath(route.path || '/')}`,
  );

  const onSwitch = (event: Event) => {
    const path = normalizePagePath((event.target as HTMLSelectElement).value);
    void router.push(path);
  };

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
  body {
    margin: 0;
    background: #eef1f4;
  }

  .preview-shell {
    min-height: 100vh;
  }

  .preview-bar {
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
    height: 52px;
    padding: 0 16px;
    color: #1f2329;
    background: #fff;
    box-shadow: 0 1px 4px rgb(0 0 0 / 8%);
  }

  .page-switch {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 13px;
  }

  .page-switch select {
    min-width: 180px;
    height: 32px;
    padding: 0 8px;
    color: #1f2329;
    background: #fff;
    border: 1px solid #d0d5dd;
    border-radius: 6px;
  }

  .back {
    font-size: 13px;
    color: #1677ff;
    text-decoration: none;
  }

  .phone {
    width: min(375px, calc(100vw - 24px));
    min-height: 667px;
    margin: 16px auto 32px;
    overflow: hidden;
    background: #fff;
    border-radius: 24px;
    box-shadow: 0 12px 40px rgb(15 23 42 / 12%);
  }

  .preview-shell.embedded {
    min-height: 100%;
    background: #fff;
  }

  .embed-page {
    min-height: 640px;
    background: #fff;
  }
</style>
