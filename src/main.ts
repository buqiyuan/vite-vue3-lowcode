import { createApp } from 'vue';
import App from './App.vue';

import { setupElementPlus } from './plugins/element-plus';
import { setupVant } from './plugins/vant';

import 'normalize.css';
import 'virtual:uno.css';
import 'animate.css';

import router from './router/';
import { setupStore } from './store/';

const app = createApp(App);

// 配置store
setupStore(app);
// 使用element-plus插件
setupElementPlus(app);
// 使用vant插件
setupVant(app);

app.config.globalProperties.$$refs = {};

// if (import.meta.env.DEV) {
window.$$refs = app.config.globalProperties.$$refs;
// }
app.use(router);
// 路由准备完毕再挂载
void router.isReady().then(() => app.mount('#app'));

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
      console.error('service worker 注册失败', error);
    });
  });
}
