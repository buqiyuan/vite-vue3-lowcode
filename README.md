# 基于 Vite+、Vue 3 与 TypeScript 的 H5 低代码平台

[![license](https://img.shields.io/github/license/buqiyuan/vite-vue3-lowcode.svg)](LICENSE)

**中文** | [English](./README.EN.md)

编辑器可以拖拽生成 H5 页面，配置属性、事件和数据源，再在预览页里跑起来。本地开发需要 Node.js 22.18 及以上，包管理器是 pnpm。

## 已经可用

- 撤销 / 重做（工具栏和 Ctrl/Cmd+Z、Ctrl/Cmd+Shift+Z），以及 Delete 删除当前组件
- 复制当前页面、清空当前页面
- 导入 / 导出项目 JSON，并按当前页面生成 Vue 单文件组件
- 左侧大纲树，点击即可选中画布上的组件
- 业务组件里的登录表单、公告列表、图文卡片
- Swagger 2.0 与 OpenAPI 3 导入模型和接口
- 预览里执行接口请求、轻提示、页面跳转和自定义脚本
- 项目保存在 IndexedDB，生产环境会注册 Service Worker 缓存静态资源
- 开发时的真机预览：二维码指向当前开发服务器上的预览页

## 还没做，也不准备在这次里假装做完

- 基于 `createRenderer` 的自定义渲染器。这会换掉现在的 Vant 渲染路径，需要单独设计。
- 列表组件的 `v-for` 作用域。现在的模型绑定只服务表单字段，重复渲染需要新的列表容器。
- 表单文案的国际化，以及上传组件。可以在现有组件注册方式上继续加。

## 技术栈

- 语言：TypeScript 6.0。先不升到 TypeScript 7，因为 `vue-tsc` 仍依赖 TypeScript 6 的编译器 API。
- 工具链：[Vite+](https://viteplus.dev/guide/) 1.9（`vp dev` / `vp build` / `vp check` / `vp lint` / `vp test`）。Vite 本体由 `vite-plus` 提供。
- 框架：Vue 3.5、Vue Router 5、Pinia 4
- UI：Element Plus、Vant 4
- 样式工具：UnoCSS（原来的 WindiCSS）
- 拖拽：`vuedraggable@4.1.0`。npm 上的 `latest` 标签是 Vue 2 版本，Vue 3 仍使用 4.1.0。

### 模型驱动的视图

从最简单的结构来看，一个模型驱动的视图体系包含以下要素：

- 模型

  - 定义状态结构
  - 定义动作

- 视图
  - 订阅状态
  - 触发动作

这是很简单的一种渲染模式，可以适用于大多数的场景。

## 克隆项目

```shell
git clone --single-branch https://github.com/buqiyuan/vite-vue3-lowcode.git
or
git clone --depth=1 https://github.com/buqiyuan/vite-vue3-lowcode.git
```

```bash
cd vite-vue3-lowcode

pnpm install

```

```bash
pnpm dev
pnpm build
pnpm check
pnpm test
```

`pnpm dev` 会启动 Vite+ 开发服务器，默认端口 `10086`。

### 功能清单

- [x] 动态添加页面
- [x] 拖拽式生成组件
- [x] IndexedDB 持久化，生产构建注册 Service Worker
- [x] 数据源管理：导入 Swagger 2.0 / OpenAPI 3
- [x] 预置函数：轻提示、跳转页面、自定义脚本
- [ ] 更多业务组件，按现有 `packages` 目录继续加
- [ ] 列表 `v-for` 与自定义渲染器，见上文说明

### 简易说明

目前在使用表单时，需要把相关的`表单控件`放到`表单容器`内部，并且需要将`按钮`放到`表单容器`内，然后再讲`按钮的type`设置为`表单提交按钮`这时候点击提交按钮才会自动收集表单容器内部的所有字段和值

### 快速生成组件属性

```javascript
// 在vant文档中 chrome控制台输入以下代码，快速生成组件属性
let propObj = {
  string: (config) => `createEditorInputProp(${JSON.stringify(config)})`,
  number: (config) => `createEditorInputNumberProp(${JSON.stringify(config)})`,
  boolean: (config) => `createEditorSwitchProp(${JSON.stringify(config)})`,
};

JSON.stringify(
  $$('#props + table tbody tr').reduce((prev, curr) => {
    const children = curr.children;
    const key = children[0].textContent.replace(/-([a-z])/g, (all, i) => i.toUpperCase());
    const child3Text = children[3].textContent;
    const defaultValue = ['true', 'false'].includes(child3Text)
      ? child3Text
      : `'${child3Text == '-' ? '' : child3Text}'`;
    const value = (propObj[children[2].textContent] ?? propObj['string'])({
      label: `'${children[1].textContent}'`,
      defaultValue,
    }).replaceAll('"', '');
    prev[key] = value;
    return prev;
  }, {}),
).replaceAll('"', '');
```

```javascript
// 在vant文档中 chrome控制台输入以下代码，快速生成组件事件
JSON.stringify(
  $$('#events + table tbody tr').reduce((prev, curr) => {
    const children = curr.children;
    const event = {
      label: children[1].textContent,
      value: children[0].textContent,
    };
    return prev.concat([event]);
  }, []),
)
  .replaceAll(/(?<!:)\"(?!,|})/g, '')
  .replace(/\"/g, "'");
```

## 部分功能演示

[![RHfBbn.gif](https://z3.ax1x.com/2021/07/07/RHfBbn.gif)](https://imgtu.com/i/RHfBbn)

## 浏览器支持

本地开发推荐使用`Chrome 80+` 浏览器

支持现代浏览器, 不支持 IE

| [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/edge/edge_48x48.png" alt=" Edge" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)</br>IE | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/edge/edge_48x48.png" alt=" Edge" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)</br>Edge | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/firefox/firefox_48x48.png" alt="Firefox" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)</br>Firefox | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/chrome/chrome_48x48.png" alt="Chrome" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)</br>Chrome | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/safari/safari_48x48.png" alt="Safari" width="24px" height="24px" />](http://godban.github.io/browsers-support-badges/)</br>Safari |
| :-: | :-: | :-: | :-: | :-: |
| not support | last 2 versions | last 2 versions | last 2 versions | last 2 versions |

### 提交规范

- `feat` 增加新功能
- `fix` 修复问题/BUG
- `style` 代码风格相关无影响运行结果的
- `perf` 优化/性能提升
- `refactor` 重构
- `revert` 撤销修改
- `test` 测试相关
- `docs` 文档/注释
- `build` 对构建系统或者外部依赖项进行了修改
- `chore` 依赖更新/脚手架配置修改等
- `workflow` 工作流改进
- `ci` 持续集成
- `types` 类型定义文件更改
- `wip` 开发中
