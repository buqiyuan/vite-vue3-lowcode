import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vite-plus/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** 压缩器可能把中文收成 \\uXXXX，两种写法都算进包。 */
function bundleHas(code: string, label: string) {
  let escaped = '';
  for (const char of label) {
    escaped += `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`;
  }
  return code.includes(label) || code.includes(escaped);
}

describe('生产包里的左侧栏', () => {
  /**
   * `(tsx|vue)` 这种 extglob 在 Rolldown 里扫不到文件，开发服务器却能扫到。
   * 这里的单测跑的是开发态模块图，所以必须直接看 `vp build` 的产物。
   */
  it('页签模块被打进产物', () => {
    execFileSync('pnpm', ['exec', 'vp', 'build'], {
      cwd: root,
      stdio: 'inherit',
      timeout: 180_000,
      env: { ...process.env, NODE_ENV: 'production', VITEST: '' },
    });
    const code = readdirSync(join(root, 'dist/assets'))
      .filter((name) => name.endsWith('.js'))
      .map((name) => readFileSync(join(root, 'dist/assets', name), 'utf8'))
      .join('\n');
    for (const label of ['基本组件', '数据源', '容器组件', '业务组件', '添加页面', '大纲']) {
      expect(bundleHas(code, label), label).toBe(true);
    }
  }, 180_000);
});
