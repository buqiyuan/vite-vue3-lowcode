<template>
  <el-config-provider :locale="zhCn">
    <router-view #="{ Component, route }">
      <component :is="Component" :key="route.path" />
    </router-view>
  </el-config-provider>
</template>

<script setup lang="ts">
  import { onMounted, provide } from 'vue';
  import zhCn from 'element-plus/es/locale/lang/zh-cn';
  import { initVisualData, injectKey } from '@/visual-editor/hooks/useVisualData';
  import { loadNewerProject } from '@/visual-editor/persistence/project-storage';

  const visualData = initVisualData();
  // 注入可视化编辑器所有配置
  provide(injectKey, visualData);

  const { saveChanges, overrideProject, localUpdatedAt, undo, redo, removeBlock, currentBlock } =
    visualData;

  window.addEventListener('beforeunload', () => {
    saveChanges();
  });

  onMounted(async () => {
    try {
      const newer = await loadNewerProject(localUpdatedAt());
      if (newer) overrideProject(newer.data);
    } catch (error) {
      console.error(error);
    }
    window.addEventListener('keydown', (event) => {
      const target = event.target as HTMLElement | null;
      const typing = target && ['INPUT', 'TEXTAREA'].includes(target.tagName);
      if (typing || target?.isContentEditable) return;
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (
        meta &&
        (event.key.toLowerCase() === 'y' || (event.shiftKey && event.key.toLowerCase() === 'z'))
      ) {
        event.preventDefault();
        redo();
      } else if (
        (event.key === 'Backspace' || event.key === 'Delete') &&
        currentBlock.value?._vid
      ) {
        event.preventDefault();
        removeBlock(currentBlock.value._vid);
      }
    });
  });
</script>

<style lang="scss">
  @import 'style/common';
</style>
