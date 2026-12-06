import { visualConfig } from '@/visual.config';
import {
  createNewBlock,
  type VisualEditorBlockData,
  type VisualEditorComponent,
} from '@/visual-editor/visual-editor.utils';

const create = (key: string, patch?: (block: VisualEditorBlockData) => void) => {
  const component = visualConfig.componentMap[key] as VisualEditorComponent | undefined;
  if (!component) {
    throw new Error(`缺少组件 ${key}`);
  }
  const block = createNewBlock(component);
  patch?.(block);
  return block;
};

const set = (block: VisualEditorBlockData, key: string, value: unknown) => {
  block.props[key] = value;
};

/** 登录表单：表单容器里放账号、密码和提交按钮。 */
export function createLoginTemplate(): VisualEditorBlockData {
  const form = create('form');
  const username = create('input', (block) => {
    set(block, 'label', '用户名');
    set(block, 'name', 'username');
    set(block, 'placeholder', '请输入用户名');
  });
  const password = create('input', (block) => {
    set(block, 'label', '密码');
    set(block, 'name', 'password');
    set(block, 'type', 'password');
    set(block, 'placeholder', '请输入密码');
  });
  const submit = create('button', (block) => {
    set(block, 'text', '登录');
    set(block, 'type', 'primary');
    set(block, 'block', true);
    set(block, 'native-type', 'submit');
  });
  form.props.slots.default.children = [username, password, submit];
  return form;
}

/** 公告列表：一条通知栏加三段说明文本。 */
export function createNoticeListTemplate(): VisualEditorBlockData[] {
  return [
    create('notice-bar', (block) => {
      set(block, 'text', '这是一条可以滚动的公告');
    }),
    create('text', (block) => set(block, 'text', '活动说明一')),
    create('text', (block) => set(block, 'text', '活动说明二')),
    create('text', (block) => set(block, 'text', '活动说明三')),
  ];
}

/** 图文卡片：图片、标题、说明和按钮。 */
export function createImageCardTemplate(): VisualEditorBlockData[] {
  return [
    create('image', (block) => {
      set(block, 'src', 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg');
      set(block, 'width', '100%');
      set(block, 'height', '180');
    }),
    create('text', (block) => set(block, 'text', '图文标题')),
    create('text', (block) => set(block, 'text', '这里是一段说明文字，可以在右侧属性里继续改。')),
    create('button', (block) => {
      set(block, 'text', '了解更多');
      set(block, 'type', 'primary');
      set(block, 'plain', true);
    }),
  ];
}

export const pageTemplates = [
  {
    key: 'login',
    title: '登录表单',
    description: '用户名、密码和提交按钮，放在表单容器里。',
    create: () => [createLoginTemplate()],
  },
  {
    key: 'notice',
    title: '公告列表',
    description: '通知栏加三段说明，适合活动页开头。',
    create: createNoticeListTemplate,
  },
  {
    key: 'card',
    title: '图文卡片',
    description: '图片、标题、说明和按钮。',
    create: createImageCardTemplate,
  },
];
