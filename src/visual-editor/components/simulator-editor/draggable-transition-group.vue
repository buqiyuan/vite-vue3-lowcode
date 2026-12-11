<template>
  <draggable
    v-model="list"
    class="dragArea list-group"
    :class="{ isDrag }"
    :component-data="{
      tag: 'ul',
      type: 'transition-group',
      name: !isDrag ? 'flip-list' : null,
    }"
    :group="group"
    :clone="clone"
    :sort="sort"
    :force-fallback="forceFallback"
    v-bind="{ ...dragOptions, ...$attrs }"
    :item-key="itemKey"
    @change="onChange"
    @start="onDragStart"
    @end="onDragEnd"
  >
    <template #item="item">
      <div :class="{ 'item-drag': item.element.draggable }" :data-el="item.element.draggable">
        <slot name="item" v-bind="item"> </slot>
      </div>
    </template>
  </draggable>
</template>

<script lang="ts" setup>
  /**
   * @name: draggable-transition-group
   * @author:卜启缘
   * @date: 2021/5/1 23:15
   * @description：draggable-transition-group
   * @update: 2021/5/1 23:15
   */
  import { computed } from 'vue';
  import draggable from 'vuedraggable';
  import { useVModel } from '@vueuse/core';
  import { beginEditorDrag, endEditorDrag } from './drag-session';

  defineOptions({
    name: 'DraggableTransitionGroup',
  });

  const props = defineProps({
    modelValue: {
      type: Array,
      default: () => [],
    },
    drag: {
      type: Boolean,
      default: false,
    },
    itemKey: {
      type: String,
      default: '_vid',
    },
    group: {
      type: Object,
      default: () => ({ name: 'components' }),
    },
    clone: Function,
    sort: {
      type: Boolean,
      default: undefined,
    },
    forceFallback: {
      type: Boolean,
      default: undefined,
    },
    fallbackClass: String,
    onChange: Function,
  });
  const emit = defineEmits(['update:modelValue', 'update:drag', 'change']);

  const list = useVModel(props, 'modelValue', emit);
  const isDrag = useVModel(props, 'drag', emit);

  /** 面板拖拽不会触发画布槽位自己的 start，所以另外记一份全局拖拽态。 */
  const onDragStart = () => {
    isDrag.value = true;
    beginEditorDrag();
  };
  const onDragEnd = () => {
    isDrag.value = false;
    endEditorDrag();
  };

  const dragOptions = computed(() => ({
    animation: 200,
    disabled: false,
    scroll: true,
    ghostClass: 'ghost',
  }));
</script>

<style lang="scss" scoped>
  @import './func.scss';

  .flip-list-move {
    transition: transform 0.5s;
  }

  .no-move {
    transition: transform 0s;
  }

  .ghost {
    background: #c8ebfb;
    opacity: 0.5;
  }

  .list-group {
    height: 100%;
    min-height: 40px;

    // &.isDrag div[data-draggable='true'] {
    //   padding: 2px 0;
    // }

    &.isDrag:not(.no-child) :deep(.list-group-item.has-slot) {
      @include showContainerBorder;
    }
  }
</style>
