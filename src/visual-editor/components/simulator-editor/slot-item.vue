<template>
  <draggable-transition-group
    v-model="slotChildren"
    v-model:drag="isDrag"
    class="inner-draggable"
    :class="{ slot: !slotChildren?.length, isDrag: isDrag || editorDragging }"
    draggable=".item-drag"
    :empty-insert-threshold="72"
    data-slot="拖拽组件到此处"
  >
    <template #item="{ element: innerElement }">
      <div
        class="list-group-item inner"
        :data-label="innerElement.label"
        :class="{
          focus: innerElement.focus,
          focusWithChild: innerElement.focusWithChild,
        }"
        @contextmenu.stop.prevent="onContextmenuBlock($event, innerElement, slotChildren)"
        @mousedown.stop="selectComp(innerElement)"
      >
        <comp-render
          :element="innerElement"
          :style="{
            pointerEvents: Object.keys(innerElement.props?.slots || {}).length ? 'auto' : 'none',
          }"
        >
          <template v-for="(value, key) in innerElement.props?.slots" :key="key" #[key]>
            <SlotItem
              v-model:children="value.children"
              v-model:drag="isDrag"
              :slot-key="key"
              :on-contextmenu-block="onContextmenuBlock"
              :select-comp="selectComp"
            />
          </template>
        </comp-render>
      </div>
    </template>
  </draggable-transition-group>
</template>

<script lang="ts" setup>
  /**
   * @name: slot-item
   * @author:卜启缘
   * @date: 2021/5/2 22:36
   * @description：slot-item
   * @update: 2021/5/2 22:36
   */

  import { PropType } from 'vue';
  import { useVModel } from '@vueuse/core';
  import DraggableTransitionGroup from './draggable-transition-group.vue';
  import { editorDragging } from './drag-session';
  import CompRender from './comp-render';
  import type { VisualEditorBlockData } from '@/visual-editor/visual-editor.utils';

  defineOptions({
    name: 'SlotItem',
  });

  const props = defineProps({
    slotKey: {
      type: String as PropType<string | number>,
      default: '',
    },
    drag: {
      type: Boolean as PropType<boolean>,
      default: false,
    },
    children: {
      type: Array as PropType<VisualEditorBlockData[]>,
      default: () => [],
    },
    selectComp: {
      type: Function as PropType<(comp: VisualEditorBlockData) => void>,
      required: true,
    },
    onContextmenuBlock: {
      type: Function as PropType<
        (
          e: MouseEvent,
          block: VisualEditorBlockData,
          parentBlocks?: VisualEditorBlockData[],
        ) => void
      >,
      required: true,
    },
  });
  const emit = defineEmits(['update:children', 'on-selected', 'update:drag']);

  const isDrag = useVModel(props, 'drag', emit);
  const slotChildren = useVModel(props, 'children', emit);

  // 初始化时设置上次选中的组件
  props.children.some((item) => item.focus && props.selectComp(item));
</script>

<style lang="scss" scoped>
  @import './func.scss';

  .inner-draggable {
    position: relative;
    width: 100%;
  }

  /* 空插槽本身要有高度，::after 是绝对定位，撑不开投放区域。 */
  .inner-draggable.slot {
    min-height: 96px;
  }

  .inner-draggable.slot::after {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 10px;
    font-size: 12px;
    line-height: 1.45;
    color: #4b5563;
    text-align: center;
    white-space: pre-line;
    pointer-events: none;
    background: rgba(64, 158, 255, 0.06);
    content: attr(data-slot);
    outline: 1px dashed #b7c3d0;
    outline-offset: -1px;
  }

  .inner-draggable.slot.isDrag::after {
    color: #1677ff;
    background: rgba(64, 158, 255, 0.18);
    outline: 2px dashed #409eff;
  }

  .list-group-item {
    position: relative;
    padding: 3px;
    cursor: move;

    &.focusWithChild {
      @include showContainerBorder;
    }

    &.focus {
      @include showSoliOutline;

      &::after {
        @include showCompLabel(top);

        opacity: 0;
        transition: opacity 0.2s;
      }

      &:hover::after {
        opacity: 1;
      }
    }
  }
</style>
