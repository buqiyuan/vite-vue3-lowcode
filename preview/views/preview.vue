<template>
  <template v-if="actions">
    <slot-item
      v-for="outItem in blocks"
      :key="outItem._vid"
      :element="outItem"
      :models="models"
      :actions="actions"
      :blocks="blocks"
    />
  </template>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import { showFailToast } from 'vant';
  import { useRoute, useRouter } from 'vue-router';
  import SlotItem from './slot-item.vue';
  import type { VisualEditorModelValue } from '@/visual-editor/visual-editor.utils';
  import {
    readStoredProject,
    projectStorageKey,
  } from '@/visual-editor/persistence/project-storage';

  const route = useRoute();
  const router = useRouter();
  const blocks = ref<VisualEditorModelValue['pages'][string]['blocks']>([]);
  const models = ref<VisualEditorModelValue['models']>([]);
  const actions = ref<VisualEditorModelValue['actions']>();

  const applyProject = (jsonData: VisualEditorModelValue | null) => {
    if (!jsonData?.pages) return false;
    const currentPage = jsonData.pages[route.path] || jsonData.pages['/'];
    if (!jsonData.pages[route.path] && currentPage?.path) router.replace(currentPage.path);
    blocks.value = currentPage?.blocks || [];
    models.value = jsonData.models || [];
    actions.value = jsonData.actions;
    document.title = currentPage?.title || document.title;
    if (currentPage?.config) {
      document.body.style.backgroundColor = currentPage.config.bgColor || '';
      document.body.style.backgroundImage = currentPage.config.bgImage
        ? `url(${currentPage.config.bgImage})`
        : '';
    }
    return true;
  };

  /** 本机没有缓存时，再向开发服务器要最近一次真机预览保存的项目。 */
  const loadRemoteProject = async () => {
    const response = await fetch('/__lowcode/schema', { cache: 'no-store' });
    if (!response.ok) return null;
    const text = await response.text();
    return readStoredProject(text);
  };

  const hasLocalProject = applyProject(readStoredProject(localStorage.getItem(projectStorageKey)));

  onMounted(async () => {
    if (hasLocalProject) return;
    let jsonData: VisualEditorModelValue | null = null;
    try {
      jsonData = await loadRemoteProject();
    } catch {
      jsonData = null;
    }
    if (!applyProject(jsonData)) showFailToast('当前没有可以预览的页面！');
  });
</script>
