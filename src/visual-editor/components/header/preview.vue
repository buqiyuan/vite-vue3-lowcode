<template>
  <el-dialog v-model="dialogVisible" custom-class="h5-preview" :show-close="false" width="360px">
    <iframe
      v-if="dialogVisible"
      :style="{ width: '100%', height: '100%' }"
      :src="previewUrl"
      frameborder="0"
      scrolling="auto"
    ></iframe>
  </el-dialog>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { useVModel } from '@vueuse/core';
  import { BASE_URL } from '@/visual-editor/utils';
  import { buildPreviewHref } from '@/visual-editor/runtime/pages';
  import { useVisualData } from '@/visual-editor/hooks/useVisualData';

  defineOptions({
    name: 'Preview',
  });

  const props = defineProps({
    visible: {
      type: Boolean,
      default: false,
    },
  });
  const emits = defineEmits(['update:visible']);

  const dialogVisible = useVModel(props, 'visible', emits);
  const { currentPagePath } = useVisualData();
  // 跟工具栏「预览」用同一条路径，避免弹层 iframe 仍停在首页。
  const previewUrl = computed(() =>
    buildPreviewHref(location.origin, BASE_URL, currentPagePath.value || '/').replace(
      location.origin,
      '',
    ),
  );
</script>

<style lang="scss">
  .h5-preview {
    overflow: hidden;

    .el-dialog__body {
      width: 360px;
      height: 640px;
      padding: 0;
    }

    .el-dialog__header {
      display: none;
    }

    .simulator {
      padding-right: 0;

      &::-webkit-scrollbar {
        width: 0;
      }
    }
  }
</style>
