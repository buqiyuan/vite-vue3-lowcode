import { Button } from 'vant';
import type { VisualEditorComponent } from '@/visual-editor/visual-editor.utils';
import {
  createEditorInputProp,
  createEditorSelectProp,
  createEditorSwitchProp,
} from '@/visual-editor/visual-editor.props';
import { useGlobalProperties } from '@/hooks/useGlobalProperties';

export default {
  key: 'button',
  moduleName: 'baseWidgets',
  label: '按钮',
  preview: () => <Button type={'default'}>按钮</Button>,
  render: ({ props, block, styles }) => {
    const { registerRef } = useGlobalProperties();

    return () => {
      const { text, ...rest } = props;
      return (
        <div style={styles}>
          <Button ref={(el) => registerRef(el, block._vid)} {...rest}>
            {text}
          </Button>
        </div>
      );
    };
  },
  resize: {
    height: true,
    width: true,
  },
  events: [
    { label: '点击', value: 'click' },
    { label: '触摸开始', value: 'touchstart' },
  ],
  props: {
    text: createEditorInputProp({ label: '按钮文字', defaultValue: '按钮' }),
    type: createEditorSelectProp({
      label: '按钮类型',
      options: [
        {
          label: '主要按钮',
          value: 'primary',
        },
        {
          label: '成功按钮',
          value: 'success',
        },
        {
          label: '默认按钮',
          value: 'default',
        },
        {
          label: '警告按钮',
          value: 'warning',
        },
        {
          label: '危险按钮',
          value: 'danger',
        },
      ],
      defaultValue: 'default',
    }),
    size: createEditorSelectProp({
      label: '按钮尺寸',
      options: [
        {
          label: '大型',
          value: 'large',
        },
        {
          label: '普通',
          value: 'normal',
        },
        {
          label: '小型',
          value: 'small',
        },
        {
          label: '迷你',
          value: 'mini',
        },
      ],
      defaultValue: 'normal',
    }),
    'native-type': createEditorSelectProp({
      label: '原生类型',
      options: [
        { label: '普通button', value: 'button' },
        {
          label: '表单提交按钮',
          value: 'submit',
        },
        {
          label: '表单重置按钮',
          value: 'reset',
        },
      ],
      defaultValue: 'button',
    }),
    to: createEditorInputProp({ label: '路由跳转' }),
    url: createEditorInputProp({ label: '跳转链接' }),
    plain: createEditorSwitchProp({ label: '朴素' }),
    replace: createEditorSwitchProp({ label: '替换历史' }),
    round: createEditorSwitchProp({ label: '圆形' }),
    square: createEditorSwitchProp({ label: '方形' }),
    block: createEditorSwitchProp({ label: '块级', defaultValue: false }),
    color: createEditorInputProp({
      label: '按钮颜色',
      tips: '按钮颜色，支持传入 linear-gradient 渐变色',
    }),
    disabled: createEditorSwitchProp({ label: '禁用' }),
    hairline: createEditorSwitchProp({ label: '细边框' }),
    icon: createEditorInputProp({ label: '图标' }),
    'icon-position': createEditorSelectProp({
      label: '图标展示位置',
      options: [
        {
          label: '左侧',
          value: 'left',
        },
        {
          label: '右侧',
          value: 'right',
        },
      ],
    }),
    'icon-prefix': createEditorInputProp({
      label: '图标类名前缀',
      tips: '图标类名前缀，同 Icon 组件的 class-prefix 属性',
    }),
    loading: createEditorSwitchProp({ label: '加载中' }),
    'loading-size': createEditorInputProp({ label: '加载图标大小' }),
    'loading-text': createEditorInputProp({ label: '加载状态提示文字' }),
    'loading-type': createEditorSelectProp({
      label: '加载图标类型',
      options: [
        { label: 'circular', value: 'circular' },
        { label: 'spinner', value: 'spinner' },
      ],
      defaultValue: 'circular',
    }),
  },
} as VisualEditorComponent;
