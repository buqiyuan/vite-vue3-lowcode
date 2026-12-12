<template>
  <div class="__slot-item">
    <comp-render :element="element" v-on="events">
      <template v-for="(value, key) in element.props?.slots" :key="key" #[key]>
        <template v-for="item in value?.children" :key="item._vid">
          <slot-item :element="item" :models="models" :actions="actions" :blocks="blocks" />
        </template>
      </template>
    </comp-render>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted } from 'vue';
  import { showToast } from 'vant';
  import { useRouter } from 'vue-router';
  import CompRender from './comp-render';
  import request from '../utils/http/request';
  import type {
    Action,
    VisualEditorActions,
    VisualEditorBlockData,
    VisualEditorModel,
  } from '@/visual-editor/visual-editor.utils';
  import { useAnimate } from '@/hooks/useAnimate';
  import { slotChildrenOf } from '@/visual-editor/runtime/block-tree';
  import { runActionHandles } from '@/visual-editor/runtime/actions';

  defineOptions({ name: 'SlotItem' });

  const props = defineProps<{
    element: VisualEditorBlockData;
    actions: VisualEditorActions;
    models: VisualEditorModel[];
    blocks: VisualEditorBlockData[];
  }>();

  const router = useRouter();

  const collectActions = (blocks: VisualEditorBlockData[] = [], bucket: Action[] = []) => {
    blocks.forEach((block) => {
      bucket.push(...(block.actions || []));
      slotChildrenOf(block).forEach((children) => collectActions(children, bucket));
    });
    return bucket;
  };

  const events = Object.fromEntries(
    (props.element.actions || []).map((action) => [
      action.event,
      () =>
        runActionHandles(action.handle, {
          actions: props.actions,
          models: props.models,
          request: (config) => request(config),
          toast: (message) => showToast(message),
          navigate: (path) => router.push(path),
          pagePath: router.currentRoute.value.path,
          componentActions: collectActions(props.blocks),
        }),
    ]),
  );

  onMounted(() => {
    const animations = props.element.animations;
    if (!animations?.length) return;
    let animateEl =
      (window.$$refs[props.element._vid]?.$el as HTMLElement) ??
      (window.$$refs[props.element._vid] as HTMLElement);
    animateEl = animateEl?.closest('.__slot-item')?.firstChild as HTMLElement;
    if (animateEl) useAnimate(animateEl, animations);
  });
</script>
