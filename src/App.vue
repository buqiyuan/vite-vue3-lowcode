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
      if (target?.closest('.monaco-editor')) return;
      const typing =
        !!target && (['INPUT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable);
      const meta = event.metaKey || event.ctrlKey;
      // 属性框里按撤销也要走编辑器历史，不能只撤输入框自己的最后一次按键。
      if (meta && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }
      if (
        meta &&
        (event.key.toLowerCase() === 'y' || (event.shiftKey && event.key.toLowerCase() === 'z'))
      ) {
        event.preventDefault();
        redo();
        return;
      }
      if (typing) return;
      if ((event.key === 'Backspace' || event.key === 'Delete') && currentBlock.value?._vid) {
        event.preventDefault();
        removeBlock(currentBlock.value._vid);
      }
    });
  });
</script>

<style lang="scss">
  @import 'style/common';
</style>
