import type { VisualEditorBlockData, VisualEditorPage } from '@/visual-editor/visual-editor.utils';

const tagOf = (key: string) => {
  const tags: Record<string, string> = {
    text: 'span',
    button: 'van-button',
    input: 'van-field',
    image: 'van-image',
    form: 'van-form',
    layout: 'van-row',
    divider: 'van-divider',
    NoticeBar: 'van-notice-bar',
    'notice-bar': 'van-notice-bar',
    'nav-bar': 'van-nav-bar',
    navBar: 'van-nav-bar',
    process: 'van-progress',
    datetimePicker: 'van-field',
    picker: 'van-field',
    checkbox: 'van-checkbox-group',
    radio: 'van-radio-group',
    rate: 'van-rate',
    slider: 'van-slider',
    stepper: 'van-stepper',
    swipe: 'van-swipe',
    switch: 'van-switch',
    tabbar: 'van-tabbar',
  };
  return tags[key] || 'div';
};

const attr = (name: string, value: unknown) => {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value === 'boolean') return value ? ` ${name}` : '';
  if (typeof value === 'number') return ` ${name}="${value}"`;
  if (typeof value === 'object') return '';
  return ` ${name}="${String(value as string | number).replace(/"/g, '&quot;')}"`;
};

const renderBlock = (block: VisualEditorBlockData, indent: string): string => {
  const props = block.props || {};
  const tag = tagOf(block.componentKey);
  if (block.componentKey === 'text') {
    return `${indent}<span${attr('style', props.color ? `color: ${props.color}` : '')}>${props.text || '文本'}</span>`;
  }
  if (block.componentKey === 'button') {
    return `${indent}<van-button${attr('type', props.type)}${attr('size', props.size)}${attr('block', props.block)}>${props.text || '按钮'}</van-button>`;
  }
  if (block.componentKey === 'layout') {
    const columns = Object.values(props.slots || {}).filter(
      (item) => item && typeof item === 'object' && 'children' in (item as object),
    ) as { span?: string | number; children?: VisualEditorBlockData[] }[];
    const cols = columns
      .map((column) => {
        const children = (column.children || [])
          .map((child) => renderBlock(child, `${indent}    `))
          .join('\n');
        return `${indent}  <van-col${attr('span', column.span)}>\n${children}\n${indent}  </van-col>`;
      })
      .join('\n');
    return `${indent}<van-row${attr('gutter', props.gutter)}>\n${cols}\n${indent}</van-row>`;
  }
  const children = (props.slots?.default?.children || []) as VisualEditorBlockData[];
  const inner = children
    .map((child) => renderBlock(child, `${indent}  `))
    .filter(Boolean)
    .join('\n');
  const attrs = [
    attr('label', props.label),
    attr('name', Array.isArray(props.name) ? props.name.at(-1) : props.name),
    attr('placeholder', props.placeholder),
    attr('type', props.type),
  ].join('');
  if (!inner) return `${indent}<${tag}${attrs} />`;
  return `${indent}<${tag}${attrs}>\n${inner}\n${indent}</${tag}>`;
};

/**
 * 把当前页面导出成一份可继续手改的 Vue 单文件组件。
 * 这是结构稿：复杂选择器、事件脚本不会原样变成可运行逻辑。
 */
export function generateVueSfc(page: VisualEditorPage) {
  const body = (page.blocks || []).map((block) => renderBlock(block, '    ')).join('\n');
  return `<template>
  <div class="lowcode-page"${page.config?.bgColor ? ` style="background: ${page.config.bgColor}"` : ''}>
${body}
  </div>
</template>

<script setup lang="ts">
/**
 * 由低代码编辑器根据「${page.title}」生成。
 * 引入 Vant 后即可作为普通页面继续修改。
 */
</script>
`;
}
