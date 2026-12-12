import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router';
import { readStoredProject, projectStorageKey } from '@/visual-editor/persistence/project-storage';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/:pathMatch(.*)*',
    component: () => import('./views/preview.vue'),
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to) => {
  const jsonData = readStoredProject(localStorage.getItem(projectStorageKey));
  document.title = jsonData?.pages?.[to.path]?.title ?? document.title;
  return true;
});

export default router;
